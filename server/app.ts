import { Hono } from 'hono'
import { processWaitlist, refuseCrossSite } from './waitlist'

export const app = new Hono()

app.get('/api/health', (c) => c.json({ ok: true }))

app.post('/api/waitlist', async (c) => {
  if (refuseCrossSite(c.req.header('sec-fetch-site'))) {
    return c.json({ error: 'Forbidden' }, 403)
  }

  let body: Record<string, unknown>
  try {
    body = (await c.req.json()) as Record<string, unknown>
  } catch {
    return c.json({ error: 'Invalid JSON' }, 400)
  }

  const clientKey =
    c.req.header('x-forwarded-for')?.split(',')[0]?.trim() ||
    c.req.header('cf-connecting-ip') ||
    'local'

  const result = await processWaitlist(body, clientKey)
  if (!result.ok) {
    return c.json({ error: result.error }, result.status)
  }
  return c.json({ ok: true })
})
