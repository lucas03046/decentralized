import { createHash } from 'node:crypto'
import pg from 'pg'

export const config = {
  runtime: 'nodejs',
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

function json(status: number, payload: Record<string, unknown>) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8' },
  })
}

function isValidEmail(email: string) {
  return email.length <= MAX_EMAIL && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

function trimField(value: unknown, max: number) {
  if (typeof value !== 'string') return null
  const next = value.trim()
  if (!next) return null
  return next.slice(0, max)
}

function rateLimited(key: string) {
  const now = Date.now()
  const recent = (hits.get(key) ?? []).filter((at) => now - at < RATE_WINDOW_MS)
  recent.push(now)
  hits.set(key, recent)
  return recent.length > RATE_MAX
}

function clientKey(request: Request) {
  const raw =
    request.headers.get('x-real-ip') ||
    request.headers.get('cf-connecting-ip') ||
    request.headers.get('x-vercel-forwarded-for') ||
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    'unknown'
  return createHash('sha256').update(raw).digest('hex').slice(0, 32)
}

async function ensureSchema(pool: pg.Pool) {
  if (cache.waitlistReady) {
    await cache.waitlistReady
    return
  }
  cache.waitlistReady = (async () => {
    const client = await pool.connect()
    try {
      await client.query(
        `create table if not exists waitlist_entries (
          id bigserial primary key,
          email text not null,
          source text not null,
          item text,
          size text,
          submitted_at timestamptz not null default now()
        )`,
      )
    } finally {
      client.release()
    }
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

export default async function handler(request: Request): Promise<Response> {
  try {
    if (request.method !== 'POST') {
      return json(405, { error: 'Method not allowed' })
    }

    const site = request.headers.get('sec-fetch-site')
    if (site && site !== 'same-origin' && site !== 'none') {
      return json(403, { error: 'Forbidden' })
    }

    if (rateLimited(clientKey(request))) {
      return json(429, { error: 'Too many requests. Try again shortly.' })
    }

    let body: Body
    try {
      body = (await request.json()) as Body
    } catch {
      return json(400, { error: 'Invalid JSON' })
    }

    const email = trimField(body.email, MAX_EMAIL) ?? ''
    const source = trimField(body.source, MAX_SOURCE) ?? ''
    const item = trimField(body.item, MAX_ITEM)
    const size = trimField(body.size, MAX_SIZE)

    if (!isValidEmail(email)) {
      return json(400, { error: 'Enter a valid email.' })
    }
    if (!source) {
      return json(400, { error: 'Missing source.' })
    }

    const databaseUrl = process.env.DATABASE_URL?.trim() ?? ''
    if (!databaseUrl) {
      console.error('[waitlist] DATABASE_URL missing')
      return json(500, { error: 'Database is not configured.' })
    }

    cache.waitlistPool ??= new pg.Pool({ connectionString: databaseUrl, max: 3 })
    await ensureSchema(cache.waitlistPool)

    const submittedAt =
      typeof body.submittedAt === 'string' && body.submittedAt
        ? body.submittedAt.slice(0, 40)
        : new Date().toISOString()

    await cache.waitlistPool.query(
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

    return json(200, { ok: true })
  } catch (error) {
    console.error('[waitlist] unhandled', error instanceof Error ? error.message : 'unknown')
    return json(500, { error: 'Something went wrong. Try again.' })
  }
}
