import type { VercelRequest, VercelResponse } from '@vercel/node'
import { clientRateKey, processWaitlist, refuseCrossSite } from '../server/waitlist'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    if (req.method !== 'POST') {
      return res.status(405).json({ error: 'Method not allowed' })
    }

    const site = req.headers['sec-fetch-site']
    const siteValue = Array.isArray(site) ? site[0] : site
    if (refuseCrossSite(siteValue)) {
      return res.status(403).json({ error: 'Forbidden' })
    }

    const rawBody = req.body
    const body =
      typeof rawBody === 'string'
        ? (JSON.parse(rawBody) as Record<string, unknown>)
        : ((rawBody ?? {}) as Record<string, unknown>)

    const forwarded = req.headers['x-forwarded-for']
    const forwardedFirst = (Array.isArray(forwarded) ? forwarded[0] : forwarded)
      ?.split(',')[0]
      ?.trim()
    const clientKey = clientRateKey([
      headerValue(req.headers['x-real-ip']),
      headerValue(req.headers['cf-connecting-ip']),
      headerValue(req.headers['x-vercel-forwarded-for']),
      forwardedFirst,
      req.socket?.remoteAddress,
    ])

    const result = await processWaitlist(body, clientKey)
    if (!result.ok) {
      return res.status(result.status).json({ error: result.error })
    }
    return res.status(200).json({ ok: true })
  } catch (error) {
    console.error('[waitlist] unhandled', error instanceof Error ? error.message : 'unknown')
    return res.status(500).json({ error: 'Something went wrong. Try again.' })
  }
}

function headerValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}
