import type { VercelRequest, VercelResponse } from '@vercel/node'
import { processWaitlist, refuseCrossSite } from '../server/waitlist'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const site = req.headers['sec-fetch-site']
  const siteValue = Array.isArray(site) ? site[0] : site
  if (refuseCrossSite(siteValue)) {
    return res.status(403).json({ error: 'Forbidden' })
  }

  const body = (req.body ?? {}) as Record<string, unknown>
  const forwarded = req.headers['x-forwarded-for']
  const clientKey = (
    Array.isArray(forwarded) ? forwarded[0] : forwarded
  )
    ?.split(',')[0]
    ?.trim() || req.socket?.remoteAddress || 'vercel'

  const result = await processWaitlist(body, clientKey)
  if (!result.ok) {
    return res.status(result.status).json({ error: result.error })
  }
  return res.status(200).json({ ok: true })
}
