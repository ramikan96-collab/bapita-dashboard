#!/usr/bin/env node
// Connects the booking alert bot. Run it yourself, in your own Terminal:
//
//   node scripts/telegram-bookings-setup.mjs
//
// It asks for the BotFather token (hidden), finds your chat, saves the three env
// vars to Vercel production and points the bot at the site. It never prints the
// token or the webhook secret. Deploy afterwards so the site picks them up.

import { spawnSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { createInterface } from 'node:readline'
import { Writable } from 'node:stream'

const WEBHOOK = 'https://book.bapita.com/api/public/telegram-bookings'

if (!process.stdin.isTTY) {
  console.error('Run this in your own Terminal window: it asks for the token.')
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

const token = await ask('Paste the bot token from BotFather, then Enter: ', true)
if (!/^\d+:[\w-]{30,}$/.test(token)) stop('That does not look like a bot token.')

async function telegram(method, body = {}) {
  let res
  try {
    res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
    })
  } catch { stop(`Could not reach Telegram (${method}).`) }
  const data = await res.json()
  if (!data.ok) stop(`Telegram ${method}: ${data.description}`)
  return data.result
}

const me = await telegram('getMe')
console.log(`Bot: @${me.username}`)
await telegram('deleteWebhook') // getUpdates is refused while a webhook is set

let chat
while (!chat) {
  await ask(`Open @${me.username} in Telegram, press Start, then press Enter here.`)
  const updates = await telegram('getUpdates')
  chat = updates.map((u) => u.message?.chat).filter((c) => c?.type === 'private').at(-1)
}
const who = [chat.first_name, chat.username && `@${chat.username}`].filter(Boolean).join(' ')
if ((await ask(`Alerts and approvals will go to ${who}. Is that you? (y/n) `)).toLowerCase() !== 'y') stop('Stopped. Nothing saved.')

const secret = randomBytes(32).toString('hex')
for (const [name, value] of [
  ['TELEGRAM_BOOKINGS_BOT_TOKEN', token],
  ['TELEGRAM_BOOKINGS_CHAT_ID', String(chat.id)],
  ['TELEGRAM_BOOKINGS_WEBHOOK_SECRET', secret],
]) {
  const run = spawnSync('vercel', ['env', 'add', name, 'production', '--force'], { input: value, encoding: 'utf8' })
  if (run.status !== 0) stop(`vercel env add ${name} failed:\n${run.stderr || run.error?.message}`)
  console.log(`Saved ${name} to Vercel.`)
}

await telegram('setWebhook', { url: WEBHOOK, secret_token: secret, allowed_updates: ['callback_query'] })
await telegram('sendMessage', { chat_id: chat.id, text: 'Connected. Good Living booking requests will arrive here after the next deploy.' })
console.log('\nDone. Tell Lyr, so the site gets deployed.')
rl.close()
