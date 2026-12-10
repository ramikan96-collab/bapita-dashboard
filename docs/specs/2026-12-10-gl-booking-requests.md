# Good Living: booking requests Rami can't miss (2026-12-10)

Why: 2 real requests were never answered (email got buried); 17 sessions reached the details form, 2 sent.

1. Telegram alert per Good Living stay request from a dedicated bot, with WhatsApp link and Approve / Decline. Email stays.
2. Form: button never grey, says what is missing; terms box and total pinned with the button; 16px inputs; notes folded. Text: agent-team `debby/content/good-living/2026-12-10-booking-form.md` (needs Rami's OK before it goes live).
3. Tracking: store unit/dates/guests step names; `send_blocked` event with the field name only.

Accept:
- Only the configured chat can approve; the webhook secret is verified; the token appears in no code, log or response.
- Only an approved request blocks dates (pending never does). Approving over an already confirmed stay is refused.
- Without the Telegram env vars everything behaves as before.
- Setup: `node scripts/telegram-bookings-setup.mjs` (run by Rami), then deploy.
