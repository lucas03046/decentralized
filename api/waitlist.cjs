const { createHash } = require('node:crypto')
const { Pool } = require('pg')

const MAX_EMAIL = 254
const MAX_SOURCE = 64
const MAX_ITEM = 200
const MAX_SIZE = 32
const RATE_WINDOW_MS = 60_000
const RATE_MAX = 12

const hits = new Map()
const cache = globalThis

function isValidEmail(email) {
  return email.length <= MAX_EMAIL && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

function trimField(value, max) {
  if (typeof value !== 'string') return null
  const next = value.trim()
  if (!next) return null
  return next.slice(0, max)
}

function headerValue(value) {
  return Array.isArray(value) ? value[0] : value
}

function rateLimited(key) {
  const now = Date.now()
  const recent = (hits.get(key) ?? []).filter((at) => now - at < RATE_WINDOW_MS)
  recent.push(now)
  hits.set(key, recent)
  return recent.length > RATE_MAX
}

function getHeader(req, name) {
  if (typeof req.headers?.get === 'function') {
    return req.headers.get(name) || undefined
  }
  return headerValue(req.headers?.[name])
}

function clientKey(req) {
  const raw =
    getHeader(req, 'x-real-ip') ||
    getHeader(req, 'cf-connecting-ip') ||
    getHeader(req, 'x-vercel-forwarded-for') ||
    getHeader(req, 'x-forwarded-for')?.split(',')[0]?.trim() ||
    req.socket?.remoteAddress ||
    'unknown'
  return createHash('sha256').update(String(raw)).digest('hex').slice(0, 32)
}

function getPool() {
  const databaseUrl = process.env.DATABASE_URL?.trim() ?? ''
  if (!databaseUrl) {
    throw new Error('DATABASE_URL missing')
  }
  if (!cache.waitlistPool) {
    const disableSsl =
      databaseUrl.includes('sslmode=disable') ||
      databaseUrl.includes('localhost') ||
      databaseUrl.includes('127.0.0.1')
    cache.waitlistPool = new Pool({
      connectionString: databaseUrl,
      max: 3,
      ssl: disableSsl ? undefined : { rejectUnauthorized: false },
    })
  }
  return cache.waitlistPool
}

async function ensureSchema(db) {
  if (cache.waitlistReady) {
    await cache.waitlistReady
    return
  }
  cache.waitlistReady = (async () => {
    await db.query(
      `create table if not exists waitlist_entries (
        id bigserial primary key,
        email text not null,
        source text not null,
        item text,
        size text,
        submitted_at timestamptz not null default now()
      )`,
    )
  })().catch((error) => {
    cache.waitlistReady = undefined
    throw error
  })
  await cache.waitlistReady
}

async function notifyTelegram(text) {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim() ?? ''
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim().replace(/^['"]|['"]$/g, '') ?? ''
  if (!token || !chatId) return

  const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      disable_web_page_preview: true,
    }),
  })
  if (!response.ok) {
    const body = await response.text().catch(() => '')
    console.error('[telegram] send failed', response.status, body.slice(0, 200))
  }
}

async function readBody(req) {
  if (typeof req.json === 'function' && !req.body) {
    return await req.json()
  }
  if (typeof req.body === 'string') {
    return JSON.parse(req.body || '{}')
  }
  if (req.body && typeof req.body === 'object') {
    return req.body
  }
  return {}
}

async function processSignup(req) {
  const site = getHeader(req, 'sec-fetch-site')
  if (site && site !== 'same-origin' && site !== 'none') {
    return { status: 403, payload: { error: 'Forbidden' } }
  }

  if (rateLimited(clientKey(req))) {
    return { status: 429, payload: { error: 'Too many requests. Try again shortly.' } }
  }

  let body
  try {
    body = await readBody(req)
  } catch {
    return { status: 400, payload: { error: 'Invalid JSON' } }
  }

  const email = trimField(body.email, MAX_EMAIL) ?? ''
  const source = trimField(body.source, MAX_SOURCE) ?? ''
  const item = trimField(body.item, MAX_ITEM)
  const size = trimField(body.size, MAX_SIZE)

  if (!isValidEmail(email)) {
    return { status: 400, payload: { error: 'Enter a valid email.' } }
  }
  if (!source) {
    return { status: 400, payload: { error: 'Missing source.' } }
  }

  const db = getPool()
  await ensureSchema(db)

  const submittedAt =
    typeof body.submittedAt === 'string' && body.submittedAt
      ? body.submittedAt.slice(0, 40)
      : new Date().toISOString()

  await db.query(
    `insert into waitlist_entries (email, source, item, size, submitted_at)
     values ($1, $2, $3, $4, $5::timestamptz)`,
    [email.toLowerCase(), source, item, size, submittedAt],
  )

  const lines = ['Drop 001 waitlist', `Email: ${email}`, `Source: ${source}`]
  if (item) lines.push(`Item: ${item}`)
  if (size) lines.push(`Size: ${size}`)
  lines.push(`At: ${submittedAt}`)

  try {
    await notifyTelegram(lines.join('\n'))
  } catch (error) {
    console.error('[telegram] unexpected', error instanceof Error ? error.message : 'unknown')
  }

  return { status: 200, payload: { ok: true } }
}

function isWebStyle(req, res) {
  return !res || typeof res.end !== 'function' || typeof Request !== 'undefined' && req instanceof Request
}

module.exports = async function handler(req, res) {
  try {
    const method = req.method || 'GET'
    if (method !== 'POST') {
      if (isWebStyle(req, res)) {
        return Response.json({ error: 'Method not allowed' }, { status: 405 })
      }
      res.statusCode = 405
      res.setHeader('content-type', 'application/json; charset=utf-8')
      res.end(JSON.stringify({ error: 'Method not allowed' }))
      return
    }

    const result = await processSignup(req)

    if (isWebStyle(req, res)) {
      return Response.json(result.payload, { status: result.status })
    }

    res.statusCode = result.status
    res.setHeader('content-type', 'application/json; charset=utf-8')
    res.end(JSON.stringify(result.payload))
  } catch (error) {
    console.error('[waitlist] unhandled', error instanceof Error ? error.message : 'unknown')
    if (isWebStyle(req, res)) {
      return Response.json({ error: 'Something went wrong. Try again.' }, { status: 500 })
    }
    res.statusCode = 500
    res.setHeader('content-type', 'application/json; charset=utf-8')
    res.end(JSON.stringify({ error: 'Something went wrong. Try again.' }))
  }
}
