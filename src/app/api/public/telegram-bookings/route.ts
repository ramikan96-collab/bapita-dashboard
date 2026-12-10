import { createHash, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { rangesOverlap, unavailableRanges } from "@/lib/stay";
import { ALERT_SLUG, telegram, telegramConfig } from "@/lib/telegram-bookings";
import { channelBlocks } from "@/lib/channel-calendar";

// Webhook of the booking alert bot: the Approve / Decline taps. "public" only in
// that there is no login session; two checks stand in for one: the secret
// Telegram echoes back on every call, and the tap coming from the host's chat.

const DATA_RE = /^(ok|no):([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i;

function sameSecret(given: string, expected: string): boolean {
  const hash = (s: string) => createHash("sha256").update(s).digest();
  return timingSafeEqual(hash(given), hash(expected));
}

interface Callback {
  id: string;
  data?: string;
  from?: { id?: number };
  message?: {
    message_id: number;
    text?: string;
    chat?: { id?: number };
    reply_markup?: { inline_keyboard?: { url?: string }[][] };
  };
}

export async function POST(req: NextRequest) {
  const config = telegramConfig();
  if (!config) return new NextResponse(null, { status: 404 });
  if (!sameSecret(req.headers.get("x-telegram-bot-api-secret-token") ?? "", config.secret)) {
    return new NextResponse(null, { status: 401 });
  }

  // Past this point always 200: anything else makes Telegram send the tap again.
  const done = () => NextResponse.json({ ok: true });

  const update = (await req.json().catch(() => null)) as { callback_query?: Callback } | null;
  const tap = update?.callback_query;
  if (!tap) return done();

  const message = tap.message;
  if (String(tap.from?.id) !== config.chatId || String(message?.chat?.id) !== config.chatId) {
    return done();
  }

  const toast = (text: string) =>
    telegram("answerCallbackQuery", { callback_query_id: tap.id, text, show_alert: true });

  const match = DATA_RE.exec(tap.data ?? "");
  if (!match || !message) {
    await toast("Unknown button.");
    return done();
  }
  const approve = match[1] === "ok";
  const bookingId = match[2];

  /** Writes the outcome under the request and drops the Approve / Decline row. */
  const close = async (outcome: string) => {
    await toast(outcome);
    const links = (message.reply_markup?.inline_keyboard ?? []).filter((row) => row.every((b) => b.url));
    await telegram("editMessageText", {
      chat_id: config.chatId,
      message_id: message.message_id,
      text: `${message.text ?? ""}\n\n${outcome}`,
      link_preview_options: { is_disabled: true },
      reply_markup: { inline_keyboard: links },
    });
  };

  const supabase = createServiceClient();
  const { data: booking, error } = await supabase
    .from("bookings")
    .select("id, business_id, service_id, status, appointment_date, check_out")
    .eq("id", bookingId)
    .maybeSingle();
  if (error) {
    await toast("Could not read the request. Try again.");
    return done();
  }
  const { data: business } = booking
    ? await supabase.from("businesses").select("slug, blocked_dates").eq("id", booking.business_id).maybeSingle()
    : { data: null };
  if (!booking || !booking.check_out || business?.slug !== ALERT_SLUG) {
    await toast("Request not found.");
    return done();
  }
  if (booking.status !== "pending") {
    await close(`Already ${booking.status === "confirmed" ? "approved" : booking.status}.`);
    return done();
  }

  if (approve) {
    const { data: rows, error: rowsError } = await supabase
      .from("bookings")
      .select("appointment_date, check_out, service_id")
      .eq("business_id", booking.business_id)
      .eq("service_id", booking.service_id)
      .eq("status", "confirmed")
      .not("check_out", "is", null);
    if (rowsError) {
      await toast("Could not check the dates. Try again.");
      return done();
    }
    // Airbnb / Booking nights: approving blind could double book, so an
    // unreadable channel calendar stops the approve.
    const channels = await channelBlocks(booking.service_id);
    if (!channels.ok) {
      await toast("Not approved: could not read the Airbnb / Booking calendar. Try again in a few minutes.");
      return done();
    }
    const wanted = { start: booking.appointment_date, end: booking.check_out };
    const taken = [
      ...unavailableRanges(rows ?? [], business.blocked_dates, booking.service_id),
      ...channels.ranges,
    ];
    if (taken.some((range) => rangesOverlap(wanted, range))) {
      await toast("Not approved: those dates are already taken (here, on Airbnb or on Booking). Decline it or free the dates first.");
      return done();
    }
  }

  // "still pending" in the filter makes a double tap harmless.
  const { data: changed, error: updateError } = await supabase
    .from("bookings")
    .update({ status: approve ? "confirmed" : "cancelled" })
    .eq("id", bookingId)
    .eq("status", "pending")
    .select("id");
  if (updateError || !changed?.length) {
    await toast("Nothing changed. Check the dashboard.");
    return done();
  }

  await close(
    approve
      ? "✅ Approved. The dates are blocked on the site. Message the guest on WhatsApp."
      : "✖ Declined. The dates stay open. Message the guest on WhatsApp.",
  );
  return done();
}
