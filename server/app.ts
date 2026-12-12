import { Hono } from 'hono'
import { clientRateKey, processWaitlist, refuseCrossSite } from './waitlist'

export const app = new Hono()

app.get('/api/health', (c) => c.json({ ok: true }))

app.post('/api/waitlist', async (c) => {
  try {
    if (refuseCrossSite(c.req.header('sec-fetch-site'))) {
      return c.json({ error: 'Forbidden' }, 403)
    }

    let body: Record<string, unknown>
    try {
      body = (await c.req.json()) as Record<string, unknown>
    } catch {
      return c.json({ error: 'Invalid JSON' }, 400)
    }

    const clientKey = clientRateKey([
      c.req.header('x-real-ip'),
      c.req.header('cf-connecting-ip'),
      c.req.header('x-vercel-forwarded-for'),
      c.req.header('x-forwarded-for')?.split(',')[0]?.trim(),
    ])

    const result = await processWaitlist(body, clientKey)
    if (!result.ok) {
      return c.json({ error: result.error }, result.status)
    }
    return c.json({ ok: true })
  } catch (error) {
    console.error('[waitlist] unhandled', error instanceof Error ? error.message : 'unknown')
    return c.json({ error: 'Something went wrong. Try again.' }, 500)
  }
})
