#!/usr/bin/env node
/**
 * Good Living Herzliya database copy: Quiet Studio becomes Private Studio, and
 * Small Kasa's short line stops saying "private studio" (Debby, 2026-12-08).
 *
 *   node scripts/good-living-private-studio-2026-12-08.mjs            # dry run: prints the plan, writes nothing
 *   node scripts/good-living-private-studio-2026-12-08.mjs --apply    # backup, update, re-read
 *
 * Run --apply right after the deploy that renames the copy-pack key and adds the
 * 301 from /quiet-studio: until both are in, one of the two studio URLs is wrong.
 *
 * Idempotent: a field that already holds the new value is skipped. The dry run
 * reads with the public anon key; --apply needs the service role and writes a
 * JSON backup of every row it touches to backups/ first (git-ignored).
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { createClient } from "@supabase/supabase-js";

const ROOT = resolve(import.meta.dirname, "..");
const SLUG = "good-living-herzeliya";
const STUDIO_ID = "32fb63be-2944-4b7d-a62c-81c7ae2a88d2";
const SMALL_ID = "d1dd2970-9848-4220-bd03-c83b2a189e16";
const PAGE_ID = "38cbf951-aefc-40cc-88a6-f90c755a1cab";
const apply = process.argv.includes("--apply");

const BODY_EN =
  "Private Studio is on the -1 floor, with stairs down to its own entrance. Street noise stays outside. The double bed sits in its own nook and the sofa opens into a bed for a third guest. The kitchen has a full-size fridge, a microwave and a kettle. Separate bathroom with a shower. There's a washing machine too. Free parking. Pets welcome. Good for a longer stay.";
const BODY_HE =
  "הסטודיו הפרטי נמצא בקומה מינוס 1, עם מדרגות שיורדות לכניסה פרטית. רעש הרחוב נשאר בחוץ. המיטה הזוגית בגומחה נפרדת והספה נפתחת למיטה לאורח שלישי. במטבח יש מקרר גדול, מיקרוגל וקומקום. חדר רחצה נפרד עם מקלחת. יש גם מכונת כביסה. חניה חינם. בעלי חיים מוזמנים. מתאים לשהייה ארוכה.";

const SERVICES = {
  [STUDIO_ID]: { name: "Private Studio", name_he: "הסטודיו הפרטי" },
  [SMALL_ID]: { description: "Studio with terrace and free parking", description_he: "סטודיו עם מרפסת וחניה חינם" },
};
const PAGE = {
  slug: "private-studio",
  title: "Private Studio",
  title_he: "הסטודיו הפרטי",
  seo_title: "Private Studio, Own Entrance | Good Living Herzliya",
  seo_description: "Private studio in Herzliya on the -1 floor with its own entrance. Free parking, pets welcome. Sleeps 3.",
};
const PAGE_CONTENT = { body: BODY_EN, body_he: BODY_HE };

function loadEnv() {
  const env = {};
  for (const line of readFileSync(join(ROOT, ".env.local"), "utf8").split("\n")) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
  return env;
}

const changed = (row, next) => Object.fromEntries(Object.entries(next).filter(([k, v]) => row[k] !== v));

async function main() {
  const env = loadEnv();
  const supabase = createClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    apply ? env.SUPABASE_SERVICE_ROLE_KEY : env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );

  const { data: biz, error } = await supabase.from("businesses").select("id").eq("slug", SLUG).single();
  if (error || !biz) throw new Error(`Business not found: ${error?.message ?? SLUG}`);

  const read = async () => {
    const { data: services, error: sErr } = await supabase
      .from("services")
      .select("id, name, name_he, description, description_he")
      .eq("business_id", biz.id)
      .in("id", Object.keys(SERVICES));
    if (sErr) throw new Error(`Services: ${sErr.message}`);
    const { data: page, error: pErr } = await supabase
      .from("pages")
      .select("id, slug, title, title_he, seo_title, seo_description, content")
      .eq("business_id", biz.id)
      .eq("id", PAGE_ID)
      .single();
    if (pErr) throw new Error(`Page: ${pErr.message}`);
    if (services.length !== 2) throw new Error(`Expected 2 units, got ${services.length}`);
    return { services, page };
  };

  const before = await read();
  const updates = [];
  for (const s of before.services) {
    const set = changed(s, SERVICES[s.id]);
    if (Object.keys(set).length) updates.push({ table: "services", id: s.id, row: s, set });
  }
  const pageSet = changed(before.page, PAGE);
  const contentSet = changed(before.page.content ?? {}, PAGE_CONTENT);
  if (Object.keys(contentSet).length) pageSet.content = { ...before.page.content, ...contentSet };
  if (Object.keys(pageSet).length) updates.push({ table: "pages", id: PAGE_ID, row: before.page, set: pageSet });

  for (const u of updates) {
    for (const [k, v] of Object.entries(u.set)) {
      const [old, next] = k === "content" ? [u.row.content, contentSet] : [u.row[k], v];
      if (k !== "content") console.log(`${u.table}.${k}\n  - ${old}\n  + ${next}`);
      else for (const [ck, cv] of Object.entries(next)) console.log(`pages.content.${ck}\n  - ${old?.[ck]}\n  + ${cv}`);
    }
  }
  if (!updates.length) return console.log("Nothing to change.");
  if (!apply) return console.log("\nDry run, nothing written. Re-run with --apply.");

  const backupDir = join(ROOT, "backups");
  mkdirSync(backupDir, { recursive: true });
  const backup = join(backupDir, `good-living-before-${Date.now()}.json`);
  writeFileSync(backup, JSON.stringify(before, null, 2));
  console.log(`\nBackup: ${backup}`);

  for (const u of updates) {
    const { data, error: uErr } = await supabase.from(u.table).update(u.set).eq("id", u.id).eq("business_id", biz.id).select("id");
    if (uErr) throw new Error(`${u.table} ${u.id}: ${uErr.message}`);
    if (data?.length !== 1) throw new Error(`${u.table} ${u.id}: ${data?.length ?? 0} rows updated, expected 1`);
  }

  const after = await read();
  console.log(`Applied. page=/${after.page.slug} units=${after.services.map((s) => `${s.name}: ${s.description}`).join(" | ")}`);
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
