import { createHash } from 'node:crypto'
import type { VercelRequest, VercelResponse } from '@vercel/node'
import pg from 'pg'

export const config = {
  maxDuration: 15,
}

const MAX_EMAIL = 254
const MAX_SOURCE = 64
const MAX_ITEM = 200
const MAX_SIZE = 32
const RATE_WINDOW_MS = 60_000
const RATE_MAX = 12

type Body = {
  email?: unknown
  source?: unknown
  item?: unknown
  size?: unknown
  submittedAt?: unknown
}

const hits = new Map<string, number[]>()
const cache = globalThis as unknown as { waitlistPool?: pg.Pool; waitlistReady?: Promise<void> }

function isValidEmail(email: string) {
  return email.length <= MAX_EMAIL && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

function trimField(value: unknown, max: number) {
  if (typeof value !== 'string') return null
  const next = value.trim()
  if (!next) return null
  return next.slice(0, max)
}

function headerValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

function rateLimited(key: string) {
  const now = Date.now()
  const recent = (hits.get(key) ?? []).filter((at) => now - at < RATE_WINDOW_MS)
  recent.push(now)
  hits.set(key, recent)
  return recent.length > RATE_MAX
}

function clientKey(req: VercelRequest) {
  const raw =
    headerValue(req.headers['x-real-ip']) ||
    headerValue(req.headers['cf-connecting-ip']) ||
    headerValue(req.headers['x-vercel-forwarded-for']) ||
    headerValue(req.headers['x-forwarded-for'])?.split(',')[0]?.trim() ||
    req.socket?.remoteAddress ||
    'unknown'
  return createHash('sha256').update(raw).digest('hex').slice(0, 32)
}

function pool() {
  const databaseUrl = process.env.DATABASE_URL?.trim() ?? ''
  if (!databaseUrl) {
    throw new Error('DATABASE_URL missing')
  }
  cache.waitlistPool ??= new pg.Pool({
    connectionString: databaseUrl,
    max: 3,
    ssl: databaseUrl.includes('sslmode=disable') ? undefined : { rejectUnauthorized: false },
  })
  return cache.waitlistPool
}

async function ensureSchema(db: pg.Pool) {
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
  })().catch((error: unknown) => {
    cache.waitlistReady = undefined
    throw error
  })
  await cache.waitlistReady
}

async function notifyTelegram(text: string) {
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

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    if (req.method !== 'POST') {
      return res.status(405).json({ error: 'Method not allowed' })
    }

    const site = headerValue(req.headers['sec-fetch-site'])
    if (site && site !== 'same-origin' && site !== 'none') {
      return res.status(403).json({ error: 'Forbidden' })
    }

    if (rateLimited(clientKey(req))) {
      return res.status(429).json({ error: 'Too many requests. Try again shortly.' })
    }

    const rawBody = req.body
    let body: Body
    try {
      body =
        typeof rawBody === 'string'
          ? (JSON.parse(rawBody) as Body)
          : ((rawBody ?? {}) as Body)
    } catch {
      return res.status(400).json({ error: 'Invalid JSON' })
    }

    const email = trimField(body.email, MAX_EMAIL) ?? ''
    const source = trimField(body.source, MAX_SOURCE) ?? ''
    const item = trimField(body.item, MAX_ITEM)
    const size = trimField(body.size, MAX_SIZE)

    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Enter a valid email.' })
    }
    if (!source) {
      return res.status(400).json({ error: 'Missing source.' })
    }

    if (!(process.env.DATABASE_URL?.trim() ?? '')) {
      return res.status(503).json({
        error: 'Waitlist database is not configured. Set DATABASE_URL and redeploy.',
      })
    }

    const db = pool()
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

    return res.status(200).json({ ok: true })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'unknown'
    console.error('[waitlist] unhandled', message)
    if (message.includes('DATABASE_URL missing')) {
      return res.status(503).json({
        error: 'Waitlist database is not configured. Set DATABASE_URL and redeploy.',
      })
    }
    return res.status(500).json({ error: 'Something went wrong. Try again.' })
  }
}
