/**
 * Stay request alerts on a bot that exists only for this. The host taps Approve or
 * Decline there; /api/public/telegram-bookings receives the tap.
 *
 * Server only. The bot token is part of every Telegram API URL, so a URL or a raw
 * fetch error must never be logged.
 */

/** The only business whose requests go to this chat: other tenants' guests are not ours to forward. */
export const ALERT_SLUG = "good-living-herzeliya";

export function telegramConfig() {
  const token = process.env.TELEGRAM_BOOKINGS_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_BOOKINGS_CHAT_ID?.trim();
  const secret = process.env.TELEGRAM_BOOKINGS_WEBHOOK_SECRET?.trim();
  return token && chatId && secret ? { token, chatId, secret } : null;
}

export async function telegram(method: string, body: Record<string, unknown>): Promise<void> {
  const config = telegramConfig();
  if (!config) return;
  try {
    const res = await fetch(`https://api.telegram.org/bot${config.token}/${method}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error(`Telegram ${method} failed: HTTP ${res.status}`);
  } catch {
    console.error(`Telegram ${method} failed: network`);
  }
}

/** Digits for wa.me: a local 05X number gets Israel's code, +44 / 0044 stay as typed. */
export function waDigits(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("00")) return digits.slice(2);
  if (digits.startsWith("0")) return `972${digits.slice(1)}`;
  return digits;
}

export interface StayAlert {
  bookingId: string;
  unit: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  guests: number;
  total: number;
  name: string;
  phone: string;
  notes: string | null;
}

export async function sendStayAlert(a: StayAlert): Promise<void> {
  const config = telegramConfig();
  if (!config) {
    console.error("Telegram booking alert skipped: env vars missing");
    return;
  }
  const day = (iso: string) =>
    new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", {
      weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
    });
  // Plain text on purpose: guest-typed values must not be read as markup.
  const text = [
    `New booking request: ${a.unit}`,
    `${day(a.checkIn)} → ${day(a.checkOut)} (${a.nights} ${a.nights === 1 ? "night" : "nights"})`,
    `Guests: ${a.guests} · Total: ₪${a.total}`,
    `${a.name} · ${a.phone}`,
    ...(a.notes ? [`Note: ${a.notes.slice(0, 500)}`] : []),
  ].join("\n");

  await telegram("sendMessage", {
    chat_id: config.chatId,
    text,
    link_preview_options: { is_disabled: true },
    reply_markup: {
      inline_keyboard: [
        [{ text: "WhatsApp the guest", url: `https://wa.me/${waDigits(a.phone)}` }],
        [
          { text: "✅ Approve", callback_data: `ok:${a.bookingId}` },
          { text: "✖ Decline", callback_data: `no:${a.bookingId}` },
        ],
      ],
    },
  });
}
