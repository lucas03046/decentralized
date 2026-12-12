import { createHash } from 'node:crypto'
import { sql } from './db'
import { notifyTelegram } from './telegram'

const MAX_EMAIL = 254
const MAX_SOURCE = 64
const MAX_ITEM = 200
const MAX_SIZE = 32
const RATE_WINDOW_MS = 60_000
const RATE_MAX = 8

type WaitlistBody = {
  email?: unknown
  source?: unknown
  item?: unknown
  size?: unknown
  submittedAt?: unknown
}

type WaitlistResult =
  | { ok: true }
  | { ok: false; status: 400 | 403 | 429 | 500; error: string }

const hits = new Map<string, number[]>()

function isValidEmail(email: string) {
  return email.length <= MAX_EMAIL && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export function refuseCrossSite(site: string | undefined) {
  return Boolean(site && site !== 'same-origin' && site !== 'none')
}

function trimField(value: unknown, max: number): string | null {
  if (typeof value !== 'string') return null
  const next = value.trim()
  if (!next) return null
  return next.slice(0, max)
}

/** Hash the client key so spoofable headers are not used as plain rate-limit buckets. */
export function clientRateKey(parts: Array<string | undefined>) {
  const raw = parts.filter(Boolean).join('|') || 'unknown'
  return createHash('sha256').update(raw).digest('hex').slice(0, 32)
}

function rateLimited(key: string) {
  const now = Date.now()
  const recent = (hits.get(key) ?? []).filter((at) => now - at < RATE_WINDOW_MS)
  recent.push(now)
  hits.set(key, recent)
  if (hits.size > 2000) {
    for (const [entry, times] of hits) {
      const kept = times.filter((at) => now - at < RATE_WINDOW_MS)
      if (kept.length === 0) hits.delete(entry)
      else hits.set(entry, kept)
    }
  }
  return recent.length > RATE_MAX
}

export async function processWaitlist(
  body: WaitlistBody,
  clientKey: string,
): Promise<WaitlistResult> {
  if (rateLimited(clientKey || 'unknown')) {
    return { ok: false, status: 429, error: 'Too many requests. Try again shortly.' }
  }

  const email = trimField(body.email, MAX_EMAIL) ?? ''
  const source = trimField(body.source, MAX_SOURCE) ?? ''
  const item = trimField(body.item, MAX_ITEM)
  const size = trimField(body.size, MAX_SIZE)

  if (!isValidEmail(email)) {
    return { ok: false, status: 400, error: 'Enter a valid email.' }
  }
  if (!source) {
    return { ok: false, status: 400, error: 'Missing source.' }
  }

  const submittedAt =
    typeof body.submittedAt === 'string' && body.submittedAt
      ? body.submittedAt.slice(0, 40)
      : new Date().toISOString()

  try {
    await sql(
      `insert into waitlist_entries (email, source, item, size, submitted_at)
       values ($1, $2, $3, $4, $5::timestamptz)`,
      [email.toLowerCase(), source, item, size, submittedAt],
    )
  } catch (error) {
    console.error('[waitlist] insert failed', error instanceof Error ? error.message : 'unknown')
    return { ok: false, status: 500, error: 'Could not save signup. Try again in a moment.' }
  }

  const lines = [
    'Drop 001 waitlist',
    `Email: ${email}`,
    `Source: ${source}`,
  ]
  if (item) lines.push(`Item: ${item}`)
  if (size) lines.push(`Size: ${size}`)
  lines.push(`At: ${submittedAt}`)

  try {
    await notifyTelegram(lines.join('\n'))
  } catch (error) {
    console.error('[telegram] unexpected', error instanceof Error ? error.message : 'unknown')
  }

  return { ok: true }
}
