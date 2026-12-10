import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { addDaysIso } from "@/lib/stay";
import { buildIcal, exportTokenMatches } from "@/lib/channel-calendar";

/**
 * GET /api/public/ical/<unitId>/<token>
 *
 * This site's CONFIRMED stays for one unit, as iCal busy blocks. The KASA
 * calendar Worker imports it and passes the nights on to Airbnb and Booking.
 * Pending requests are left out on purpose: only an accepted stay holds dates.
 * The token is per unit (lib/channel-calendar exportToken); any miss is a 404.
 */
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ unitId: string; token: string }> },
) {
  const { unitId, token } = await params;
  const notFound = () => new NextResponse(null, { status: 404 });
  const cleanToken = token.replace(/\.ics$/, "");
  if (!/^[0-9a-f-]{36}$/i.test(unitId) || !exportTokenMatches(unitId, cleanToken)) return notFound();

  const supabase = createServiceClient();
  const { data: unit } = await supabase.from("services").select("id, business_id").eq("id", unitId).maybeSingle();
  if (!unit) return notFound();

  // Recent past kept so a stay in progress still blocks its remaining nights.
  const since = addDaysIso(new Date().toISOString().slice(0, 10), -30);
  const { data: rows, error } = await supabase
    .from("bookings")
    .select("id, appointment_date, check_out")
    .eq("business_id", unit.business_id)
    .eq("service_id", unitId)
    .eq("status", "confirmed")
    .not("check_out", "is", null)
    .gte("check_out", since);
  // An empty calendar would read as "all free" to Airbnb: fail loudly instead.
  if (error) return new NextResponse(null, { status: 503 });

  const stays = (rows ?? []).map((r) => ({ id: r.id as string, start: r.appointment_date as string, end: r.check_out as string }));
  return new NextResponse(buildIcal(stays), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
