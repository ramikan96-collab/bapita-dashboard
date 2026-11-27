# Good Living showcase layout (2026-11-28)

**What:** new layout for book.bapita.com/good-living-herzeliya (EN + /he), approved by Rami on a mockup ("Option B").
**Why:** blurry logo (wide logo cropped into a 56px circle), WhatsApp button over the bottom bar, blurry phone hero (phone-width image stretched ~2.7x), empty desktop (600px column), 5 booking buttons on one screen, "GOOD LIVI…" phone header.

- Opt-in per brand copy pack: `showcase` block in `lib/brand-copy/<slug>.ts`, stay businesses only. Rendered by `BookingShell` instead of `DarkPage`; Beit Rakia and every other dark page unchanged.
- Top: 5-photo grid (pack picks by photo key, topped up per unit) on >=768px, swipe row with counter on phones. Click = Lightbox with all photos.
- Desktop (>=1024px): content left, sticky booking box right (apartment select, dates, one CTA, WhatsApp link). Phones/tablets: one fixed bar (price, WhatsApp, CTA) above the cookie banner.
- Booking still goes through `StayOverlay`; the box only picks the unit and opens it.
- Logo: trimmed transparent PNGs in `public/brands/good-living-herzeliya/` (mark in header, full in "Your host").
- Custom line icons (`_shared/LineIcon`), round flags in `LangToggle` behind a `flags` prop (off elsewhere).
- New UI strings in `translations/{en,he}.ts` under `showcase`; highlight labels in the pack restate approved facts, Debby to review wording.

**Acceptance:** lint (changed files) + build pass; EN/HE desktop + phone render with no horizontal scroll or console errors; box select, CTA, unit button, lightbox work; Beit Rakia still renders DarkPage.
**Not done:** cookie banner left as is (shared by every site, legal wording).
