// Checks the Airbnb / Booking calendar sync logic without network or DB.
//   npx tsx scripts/verify-channel-calendar.ts
import assert from "node:assert/strict";

import { parseIcalRanges, buildIcal, exportToken, exportTokenMatches } from "../src/lib/channel-calendar";

// Read at call time, so setting it here is enough.
process.env.STAY_ICAL_SECRET = "test-secret-not-real";

let passed = 0;
const check = (name: string, fn: () => void) => { fn(); passed++; console.log(`ok  ${name}`); };

const AIRBNB = [
  "BEGIN:VCALENDAR", "VERSION:2.0",
  "BEGIN:VEVENT", "DTSTART;VALUE=DATE:20270105", "DTEND;VALUE=DATE:20270108", "SUMMARY:Reserved", "END:VEVENT",
  "BEGIN:VEVENT", "DTSTART:20270110T140000Z", "DTEND:20270111T100000Z", "SUMMARY:Not available", "END:VEVENT",
  "BEGIN:VEVENT", "DTSTART;VALUE=DATE:20270120", "SUMMARY:One day, no end", "END:VEVENT",
  "BEGIN:VEVENT", "DTSTART;VALUE=DATE:2027", "END:VEVENT",
  "END:VCALENDAR",
].join("\r\n");

check("parses all-day, timed and end-less events; skips junk", () => {
  assert.deepEqual(parseIcalRanges(AIRBNB), [
    { start: "2027-01-05", end: "2027-01-08" },
    { start: "2027-01-10", end: "2027-01-11" },
    { start: "2027-01-20", end: "2027-01-21" },
  ]);
});

check("unfolds continuation lines", () => {
  const folded = "BEGIN:VEVENT\r\nDTSTART;VALUE=DATE:2027\r\n 0301\r\nDTEND;VALUE=DATE:20270303\r\nEND:VEVENT";
  assert.deepEqual(parseIcalRanges(folded), [{ start: "2027-03-01", end: "2027-03-03" }]);
});

check("export round-trips and carries no guest data", () => {
  const body = buildIcal([{ id: "abc", start: "2027-02-01", end: "2027-02-04" }]);
  assert.deepEqual(parseIcalRanges(body), [{ start: "2027-02-01", end: "2027-02-04" }]);
  assert.match(body, /SUMMARY:Booked \(website\)/);
  assert.ok(body.endsWith("\r\n"));
  assert.ok(!/NAME|PHONE|DESCRIPTION|₪/.test(body));
});

check("token: per unit, exact match only", () => {
  const unit = "11111111-1111-1111-1111-111111111111";
  const token = exportToken(unit)!;
  assert.equal(token.length, 40);
  assert.ok(exportTokenMatches(unit, token));
  assert.ok(!exportTokenMatches("22222222-2222-2222-2222-222222222222", token));
  assert.ok(!exportTokenMatches(unit, token.slice(0, 39)));
  assert.ok(!exportTokenMatches(unit, ""));
});

check("no secret, no export", () => {
  delete process.env.STAY_ICAL_SECRET;
  assert.equal(exportToken("x"), null);
  assert.ok(!exportTokenMatches("x", "anything"));
});

console.log(`\n${passed} checks passed`);
