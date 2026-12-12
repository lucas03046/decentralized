import type { VercelRequest, VercelResponse } from '@vercel/node'
import { sql } from '../server/db'
import { notifyTelegram } from '../server/telegram'

type WaitlistBody = {
  email?: unknown
  source?: unknown
  item?: unknown
  size?: unknown
  submittedAt?: unknown
}

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
}

function refuseCrossSite(site: string | string[] | undefined) {
  const value = Array.isArray(site) ? site[0] : site
  return Boolean(value && value !== 'same-origin' && value !== 'none')
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  if (refuseCrossSite(req.headers['sec-fetch-site'])) {
    return res.status(403).json({ error: 'Forbidden' })
  }

  const body = (req.body ?? {}) as WaitlistBody
  const email = typeof body.email === 'string' ? body.email.trim() : ''
  const source = typeof body.source === 'string' ? body.source.trim() : ''
  const item = typeof body.item === 'string' ? body.item.trim() : null
  const size = typeof body.size === 'string' ? body.size.trim() : null

  if (!isValidEmail(email)) {
    return res.status(400).json({ error: 'Enter a valid email.' })
  }
  if (!source) {
    return res.status(400).json({ error: 'Missing source.' })
  }

  const submittedAt =
    typeof body.submittedAt === 'string' && body.submittedAt
      ? body.submittedAt
      : new Date().toISOString()

  await sql(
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
    console.error('[telegram] unexpected', error)
  }

  return res.status(200).json({ ok: true })
}
