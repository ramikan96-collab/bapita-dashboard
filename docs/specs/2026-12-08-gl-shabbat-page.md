# Good Living: Shabbat stay pages, EN + HE (2026-12-08)

What: /good-living-herzeliya/shabbat and /he/shabbat, plus one link in each home page's Location text.
Why: a narrower search than "vacation rentals in Herzliya"; the synagogue is a 2-minute walk.
Copy: verbatim from agent-team debby/content/good-living/2026-12-08-shabbat-page.md. No events, kosher, timer or elevator claims.

Decisions:
- Pages live in the brand copy pack (`guides`), not the `pages` table: no database write, and not in any navigation.
- Home link sits after the synagogue sentence; the rest of the paragraph starts on a new line so the arrow ends it.

Acceptance: own title, description, h1, self canonical, EN/HE hreflang + x-default, in the sitemap,
unit links and booking button in the page's language. Gate: `node scripts/seo-check.mjs <base>`.
