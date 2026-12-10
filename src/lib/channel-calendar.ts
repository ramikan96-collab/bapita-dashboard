/**
 * Calendar sync with Airbnb and Booking, through the KASA calendar Worker.
 *
 * In:  the Worker publishes, per unit, an iCal of every night taken on the other
 *      channels (Airbnb, Booking, manual). `STAY_CHANNEL_FEEDS` maps a unit
 *      (services.id) to that feed URL. Those nights are unbookable here.
 * Out: /api/public/ical/<unit>/<token> serves this site's CONFIRMED stays, which
 *      the Worker imports and passes on to Airbnb and Booking. Pending requests
 *      hold nothing (Rami, 2026-12-10).
 *
 * Server only. Feed URLs carry a token: never log one.
 */
import { createHmac, timingSafeEqual } from "node:crypto";
import { addDaysIso, isIsoDate, type DateRange } from "@/lib/stay";

const FETCH_TIMEOUT_MS = 5000;
/** Seconds a fetched feed is reused. Airbnb and Booking refresh slower than this. */
const FEED_REVALIDATE_S = 300;

function feedMap(): Record<string, string> {
  try {
    const parsed = JSON.parse(process.env.STAY_CHANNEL_FEEDS ?? "{}");
    return parsed && typeof parsed === "object" ? (parsed as Record<string, string>) : {};
  } catch {
    console.error("STAY_CHANNEL_FEEDS is not valid JSON");
    return {};
  }
}

/** All-day `YYYYMMDD` (optionally with a time part) -> `YYYY-MM-DD`, else null. */
function icalDate(value: string): string | null {
  const m = /^(\d{4})(\d{2})(\d{2})/.exec(value.trim());
  if (!m) return null;
  const iso = `${m[1]}-${m[2]}-${m[3]}`;
  return isIsoDate(iso) ? iso : null;
}

/** Busy ranges from an iCal body. Checkout (DTEND) is exclusive, as in iCal. */
export function parseIcalRanges(body: string): DateRange[] {
  // Unfold continuation lines (RFC 5545 §3.1) before reading properties.
  const lines = body.replace(/\r?\n[ \t]/g, "").split(/\r?\n/);
  const ranges: DateRange[] = [];
  let start: string | null = null;
  let end: string | null = null;
  let inEvent = false;
  for (const line of lines) {
    if (line === "BEGIN:VEVENT") { inEvent = true; start = end = null; continue; }
    if (line === "END:VEVENT") {
      if (inEvent && start) {
        const stop = end && end > start ? end : addDaysIso(start, 1);
        ranges.push({ start, end: stop });
      }
      inEvent = false;
      continue;
    }
    if (!inEvent) continue;
    const colon = line.indexOf(":");
    if (colon < 0) continue;
    const name = line.slice(0, colon).split(";")[0].toUpperCase();
    if (name === "DTSTART") start = icalDate(line.slice(colon + 1));
    else if (name === "DTEND") end = icalDate(line.slice(colon + 1));
  }
  return ranges;
}

export type ChannelBlocks =
  | { ok: true; ranges: DateRange[] }
  /** Feed configured but unreadable: callers decide whether to fail open or closed. */
  | { ok: false; ranges: [] };

/**
 * Nights taken on Airbnb / Booking for one unit. A unit with no feed configured
 * returns ok with no ranges, so other stay businesses are untouched.
 */
export async function channelBlocks(unitId: string): Promise<ChannelBlocks> {
  const url = feedMap()[unitId];
  if (!url) return { ok: true, ranges: [] };
  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      next: { revalidate: FEED_REVALIDATE_S },
    });
    if (!res.ok) {
      console.error(`Channel calendar for unit ${unitId} failed: HTTP ${res.status}`);
      return { ok: false, ranges: [] };
    }
    const body = await res.text();
    if (!body.includes("BEGIN:VCALENDAR")) {
      console.error(`Channel calendar for unit ${unitId} is not iCal`);
      return { ok: false, ranges: [] };
    }
    return { ok: true, ranges: parseIcalRanges(body) };
  } catch {
    console.error(`Channel calendar for unit ${unitId} failed: network`);
    return { ok: false, ranges: [] };
  }
}

// ── Export: this site's confirmed stays ────────────────────────────────────

/** Per-unit token for the export URL, derived so nothing needs storing. */
export function exportToken(unitId: string): string | null {
  const secret = process.env.STAY_ICAL_SECRET?.trim();
  if (!secret) return null;
  return createHmac("sha256", secret).update(`stay-ical:${unitId}`).digest("hex").slice(0, 40);
}

export function exportTokenMatches(unitId: string, given: string): boolean {
  const expected = exportToken(unitId);
  if (!expected || given.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(given), Buffer.from(expected));
}

const icalDay = (iso: string) => iso.replaceAll("-", "");

/** Busy blocks only: no names, phones or prices leave the site. */
export function buildIcal(stays: { id: string; start: string; end: string }[], now = new Date()): string {
  const stamp = now.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Bapita//Stay calendar//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
  ];
  for (const s of stays) {
    lines.push(
      "BEGIN:VEVENT",
      `UID:${s.id}@book.bapita.com`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${icalDay(s.start)}`,
      `DTEND;VALUE=DATE:${icalDay(s.end)}`,
      "SUMMARY:Booked (website)",
      "TRANSP:OPAQUE",
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return lines.join("\r\n") + "\r\n";
}
