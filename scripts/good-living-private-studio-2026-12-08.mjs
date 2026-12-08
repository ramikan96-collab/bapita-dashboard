#!/usr/bin/env node
/**
 * Good Living Herzliya database copy: Quiet Studio becomes Private Studio, and
 * Small Kasa's short line stops saying "private studio" (Debby, 2026-12-08).
 *
 *   node scripts/good-living-private-studio-2026-12-08.mjs            # dry run: prints the plan, writes nothing
 *   node scripts/good-living-private-studio-2026-12-08.mjs --apply    # backup, update, re-read
 *   node scripts/good-living-private-studio-2026-12-08.mjs --restore backups/<file>.json [--apply]
 *
 * Release order: --apply FIRST, then deploy. The previous code already renders
 * /private-studio from the database, so only old /quiet-studio links 404 until
 * the deploy lands. Deploying first would 404 the studio for everyone.
 * Rollback order is the reverse: roll the deploy back, then --restore.
 *
 * Idempotent: a field that already holds the target value is skipped. A dry run
 * reads with the public anon key; --apply needs the service role and writes a
 * JSON backup of the rows to backups/ first (git-ignored).
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { isDeepStrictEqual } from "node:util";
import { createClient } from "@supabase/supabase-js";

const ROOT = resolve(import.meta.dirname, "..");
const SLUG = "good-living-herzeliya";
const STUDIO_ID = "32fb63be-2944-4b7d-a62c-81c7ae2a88d2";
const SMALL_ID = "d1dd2970-9848-4220-bd03-c83b2a189e16";
const PAGE_ID = "38cbf951-aefc-40cc-88a6-f90c755a1cab";
const SERVICE_FIELDS = ["name", "name_he", "description", "description_he"];
const PAGE_FIELDS = ["slug", "title", "title_he", "seo_title", "seo_description", "content"];

const apply = process.argv.includes("--apply");
const restoreAt = process.argv.indexOf("--restore");
const restoreFile = restoreAt > -1 ? process.argv[restoreAt + 1] : null;

const BODY_EN =
  "Private Studio is on the -1 floor, with stairs down to its own entrance. Street noise stays outside. The double bed sits in its own nook and the sofa opens into a bed for a third guest. The kitchen has a full-size fridge, a microwave and a kettle. Separate bathroom with a shower. There's a washing machine too. Free parking. Pets welcome. Good for a longer stay.";
const BODY_HE =
  "הסטודיו הפרטי נמצא בקומה מינוס 1, עם מדרגות שיורדות לכניסה פרטית. רעש הרחוב נשאר בחוץ. המיטה הזוגית בגומחה נפרדת והספה נפתחת למיטה לאורח שלישי. במטבח יש מקרר גדול, מיקרוגל וקומקום. חדר רחצה נפרד עם מקלחת. יש גם מכונת כביסה. חניה חינם. בעלי חיים מוזמנים. מתאים לשהייה ארוכה.";

const RENAME = {
  services: {
    [STUDIO_ID]: { name: "Private Studio", name_he: "הסטודיו הפרטי" },
    [SMALL_ID]: { description: "Studio with terrace and free parking", description_he: "סטודיו עם מרפסת וחניה חינם" },
  },
  page: {
    slug: "private-studio",
    title: "Private Studio",
    title_he: "הסטודיו הפרטי",
    seo_title: "Private Studio, Own Entrance | Good Living Herzliya",
    seo_description: "Private studio in Herzliya on the -1 floor with its own entrance. Free parking, pets welcome. Sleeps 3.",
  },
};

const pick = (row, keys) => Object.fromEntries(keys.map((k) => [k, row[k]]));
const changed = (row, next) => Object.fromEntries(Object.entries(next).filter(([k, v]) => !isDeepStrictEqual(row[k], v)));

/** What the rows should hold: the rename, or the values saved in a backup. */
function target(current) {
  if (!restoreFile) {
    const content = { ...current.page.content, body: BODY_EN, body_he: BODY_HE };
    return { services: RENAME.services, page: { ...RENAME.page, content } };
  }
  const saved = JSON.parse(readFileSync(resolve(restoreFile), "utf8"));
  if (saved.page?.id !== PAGE_ID) throw new Error("Not a backup written by this script");
  return {
    services: Object.fromEntries(saved.services.map((s) => [s.id, pick(s, SERVICE_FIELDS)])),
    page: pick(saved.page, PAGE_FIELDS),
  };
}

// Services first: the page row carries the URL, so it changes last.
function plan(current, want) {
  const updates = current.services.map((row) => ({ table: "services", id: row.id, row, set: changed(row, want.services[row.id]) }));
  updates.push({ table: "pages", id: PAGE_ID, row: current.page, set: changed(current.page, want.page) });
  return updates.filter((u) => Object.keys(u.set).length);
}

function print(updates) {
  for (const u of updates) {
    for (const [k, v] of Object.entries(u.set)) {
      if (k !== "content") console.log(`${u.table}.${k}\n  - ${u.row[k]}\n  + ${v}`);
      else
        for (const [ck, cv] of Object.entries(changed(u.row.content ?? {}, v)))
          console.log(`pages.content.${ck}\n  - ${u.row.content?.[ck]}\n  + ${cv}`);
    }
  }
}

function loadEnv() {
  const env = {};
  for (const line of readFileSync(join(ROOT, ".env.local"), "utf8").split("\n")) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
  return env;
}

async function main() {
  if (restoreAt > -1 && !restoreFile) throw new Error("--restore needs a backup file");
  const env = loadEnv();
  const key = apply ? env.SUPABASE_SERVICE_ROLE_KEY : env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!key) throw new Error(`${apply ? "SUPABASE_SERVICE_ROLE_KEY" : "NEXT_PUBLIC_SUPABASE_ANON_KEY"} is not set in .env.local`);
  const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, key);

  const { data: biz, error } = await supabase.from("businesses").select("id").eq("slug", SLUG).single();
  if (error || !biz) throw new Error(`Business not found: ${error?.message ?? SLUG}`);

  const read = async () => {
    const { data: services, error: sErr } = await supabase
      .from("services")
      .select(["id", ...SERVICE_FIELDS].join(", "))
      .eq("business_id", biz.id)
      .in("id", [STUDIO_ID, SMALL_ID]);
    if (sErr) throw new Error(`Services: ${sErr.message}`);
    const { data: page, error: pErr } = await supabase
      .from("pages")
      .select(["id", ...PAGE_FIELDS].join(", "))
      .eq("business_id", biz.id)
      .eq("id", PAGE_ID)
      .single();
    if (pErr) throw new Error(`Page: ${pErr.message}`);
    if (services.length !== 2) throw new Error(`Expected 2 units, got ${services.length}`);
    return { services, page };
  };

  const before = await read();
  const want = target(before);
  const updates = plan(before, want);
  print(updates);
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

  const left = plan(await read(), want);
  if (left.length) throw new Error(`Read back differs: ${left.map((u) => `${u.table}.${Object.keys(u.set)}`).join(" ")}`);
  console.log("Applied and read back.");
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
