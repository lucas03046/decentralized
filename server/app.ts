import { Hono } from 'hono'
import { sql } from './db'
import { notifyTelegram } from './telegram'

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

function refuseCrossSite(site: string | undefined) {
  return Boolean(site && site !== 'same-origin' && site !== 'none')
}

export const app = new Hono()

app.get('/api/health', (c) => c.json({ ok: true }))

app.post('/api/waitlist', async (c) => {
  if (refuseCrossSite(c.req.header('sec-fetch-site'))) {
    return c.json({ error: 'Forbidden' }, 403)
  }

  let body: WaitlistBody
  try {
    body = (await c.req.json()) as WaitlistBody
  } catch {
    return c.json({ error: 'Invalid JSON' }, 400)
  }

  const email = typeof body.email === 'string' ? body.email.trim() : ''
  const source = typeof body.source === 'string' ? body.source.trim() : ''
  const item = typeof body.item === 'string' ? body.item.trim() : null
  const size = typeof body.size === 'string' ? body.size.trim() : null

  if (!isValidEmail(email)) {
    return c.json({ error: 'Enter a valid email.' }, 400)
  }
  if (!source) {
    return c.json({ error: 'Missing source.' }, 400)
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
    console.error('[telegram] unexpected', error)
  }

  return c.json({ ok: true })
})
