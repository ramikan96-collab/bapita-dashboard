#!/usr/bin/env node
// Connects the Good Living site to the KASA calendar (Airbnb / Booking sync).
// Run it yourself, in your own Terminal, from the book repo:
//
//   node scripts/calendar-sync-setup.mjs
//
// It asks for the KASA calendar password (hidden), then:
//   1. matches each Good Living unit on the site to a KASA unit,
//   2. makes a new STAY_ICAL_SECRET and tells KASA where each unit's site calendar is,
//   3. saves STAY_ICAL_SECRET and STAY_CHANNEL_FEEDS to Vercel production,
//   4. writes the Airbnb and Booking calendar links to a private file for you to paste.
// Nothing secret is printed. Safe to re-run: every run replaces the previous links.
// Deploy the site afterwards so it picks up the new settings.

import { spawnSync } from 'node:child_process'
import { createHmac, randomBytes } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { createInterface } from 'node:readline'
import { Writable } from 'node:stream'

const SITE = 'https://book.bapita.com'
const KASA = 'https://kasa-calendar.ramikan96.workers.dev'
const SLUG = 'good-living-herzeliya'
const LINKS_FILE = join(homedir(), 'Desktop', 'calendar-links-PRIVATE.txt')

if (!process.stdin.isTTY) {
  console.error('Run this in your own Terminal window: it asks for a password.')
  process.exit(1)
}

let hidden = false
const out = new Writable({ write(chunk, enc, cb) { if (!hidden) process.stdout.write(chunk, enc); cb() } })
const rl = createInterface({ input: process.stdin, output: out, terminal: true })
const ask = (question, secret = false) => new Promise((resolve) => {
  rl.question(question, (answer) => {
    if (secret) { hidden = false; process.stdout.write('\n') }
    resolve(answer.trim())
  })
  hidden = secret
})
const stop = (message) => { console.error(message); process.exit(1) }

// ── The site's units, read with the service key from .env.local ──────────────
const env = Object.fromEntries(
  readFileSync('.env.local', 'utf8').split('\n')
    .map((l) => /^([A-Z0-9_]+)=(.*)$/.exec(l.trim()))
    .filter(Boolean)
    .map(([, k, v]) => [k, v.replace(/^["']|["']$/g, '')]),
)
const sbUrl = env.NEXT_PUBLIC_SUPABASE_URL
const sbKey = env.SUPABASE_SERVICE_ROLE_KEY
if (!sbUrl || !sbKey) stop('.env.local is missing the Supabase settings. Run this from the book repo folder.')
async function sb(path) {
  const res = await fetch(`${sbUrl}/rest/v1/${path}`, { headers: { apikey: sbKey, Authorization: `Bearer ${sbKey}` } })
  if (!res.ok) stop(`Could not read the site database (HTTP ${res.status}).`)
  return res.json()
}
const [biz] = await sb(`businesses?slug=eq.${SLUG}&select=id`)
if (!biz) stop('Good Living not found on the site.')
const siteUnits = await sb(`services?business_id=eq.${biz.id}&select=id,name&order=name`)
if (!siteUnits.length) stop('No Good Living units found on the site.')

// ── KASA login ───────────────────────────────────────────────────────────────
const password = await ask('KASA calendar password (hidden), then Enter: ', true)
const login = await fetch(`${KASA}/api/login`, {
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }),
})
if (!login.ok) stop(`KASA login failed (HTTP ${login.status}).`)
const cookie = (login.headers.get('set-cookie') ?? '').split(';')[0]
if (!cookie) stop('KASA login gave no session.')
async function kasa(method, path, body) {
  const res = await fetch(`${KASA}${path}`, {
    method, headers: { Cookie: cookie, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined,
  })
  if (!res.ok) stop(`KASA ${method} ${path} failed (HTTP ${res.status}). Is the new calendar version deployed?`)
  return res.json()
}
const sync = await kasa('GET', '/api/settings/sync')
const kasaUnits = [...new Set(sync.exports.map((e) => e.unitId))]
const exportUrl = (unitId, channel) => sync.exports.find((e) => e.unitId === unitId && e.channel === channel)?.url

// ── Match units ──────────────────────────────────────────────────────────────
console.log('\nKASA units:')
kasaUnits.forEach((u, i) => console.log(`  ${i + 1}. ${u}`))
const pairs = []
for (const unit of siteUnits) {
  const pick = await ask(`Site unit "${unit.name}" is which KASA unit? (number, or Enter to skip) `)
  if (!pick) continue
  const kasaUnit = kasaUnits[Number(pick) - 1]
  if (!kasaUnit) stop('Not a number from the list. Nothing saved.')
  pairs.push({ site: unit, kasaUnit })
}
if (!pairs.length) stop('No units matched. Nothing saved.')
if (new Set(pairs.map((p) => p.kasaUnit)).size !== pairs.length) stop('Two site units point at one KASA unit. Nothing saved.')
console.log('')
pairs.forEach((p) => console.log(`  ${p.site.name}  ->  ${p.kasaUnit}`))
if ((await ask('Is that right? (y/n) ')).toLowerCase() !== 'y') stop('Stopped. Nothing saved.')

// ── Wire it ──────────────────────────────────────────────────────────────────
// Same derivation as src/lib/channel-calendar.ts exportToken.
const secret = randomBytes(32).toString('hex')
const token = (unitId) => createHmac('sha256', secret).update(`stay-ical:${unitId}`).digest('hex').slice(0, 40)

const feeds = {}
for (const { site, kasaUnit } of pairs) {
  // KASA fetches this at once and gets 404 until the site is redeployed: expected, it retries every 30 min.
  await kasa('PUT', '/api/settings/site-feeds', { unitId: kasaUnit, url: `${SITE}/api/public/ical/${site.id}/${token(site.id)}` })
  const siteExport = exportUrl(kasaUnit, 'site')
  if (!siteExport) stop(`KASA has no site link for ${kasaUnit}.`)
  feeds[site.id] = siteExport
  console.log(`KASA now reads the site calendar of ${site.name}.`)
}

for (const [name, value] of [['STAY_ICAL_SECRET', secret], ['STAY_CHANNEL_FEEDS', JSON.stringify(feeds)]]) {
  const run = spawnSync('vercel', ['env', 'add', name, 'production', '--force'], { input: value, encoding: 'utf8' })
  if (run.status !== 0) stop(`vercel env add ${name} failed:\n${run.stderr || run.error?.message}`)
  console.log(`Saved ${name} to Vercel.`)
}

const lines = ['Calendar links: PRIVATE, anyone with a link can read busy dates. Delete this file once pasted.', '']
for (const { site, kasaUnit } of pairs) {
  lines.push(`${site.name} (${kasaUnit})`)
  lines.push(`  Airbnb  -> Calendar -> Connect another calendar -> paste:  ${exportUrl(kasaUnit, 'airbnb')}`)
  lines.push(`  Booking -> Rates & availability -> Sync calendars -> paste:  ${exportUrl(kasaUnit, 'booking')}`)
  lines.push('')
}
writeFileSync(LINKS_FILE, lines.join('\n'), { mode: 0o600 })
console.log(`\nDone. Airbnb and Booking links are in ${LINKS_FILE}.`)
console.log('Tell Lyr, so the site gets redeployed with the new settings.')
rl.close()
