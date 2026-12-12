# DECENTRALIZED

Drop 001 waitlist — Tee and Hoodie, edition of 100 + NFT.

```bash
npm install
npm run dev
```

Production:

```bash
npm run build
npm start
```

## Waitlist

Signups `POST /api/waitlist` with JSON:

```json
{
  "email": "fan@example.com",
  "item": "Tee / White body / Black print",
  "source": "product",
  "submittedAt": "2026-12-12T15:00:00.000Z"
}
```

Entries are stored in Postgres (PGlite locally). When `TELEGRAM_BOT_TOKEN` is set, each signup also messages `@lucasios` on Telegram. Without the token, the server logs a mock Telegram line instead.

## Vercel + custom domain

1. Import the GitHub repo in [Vercel](https://vercel.com/new) (or `npx vercel`).
2. Set environment variables:
   - `DATABASE_URL` — Postgres connection string (Neon / Supabase / Vercel Postgres)
   - `DATABASE_URL_UNPOOLED` — optional direct URL for migrations
   - `TELEGRAM_BOT_TOKEN` — for Telegram alerts to `@lucasios`
3. Deploy. The Vite app is served from `dist`; `POST /api/waitlist` runs as a serverless function.
4. In the Vercel project → **Settings → Domains**, add your domain and point DNS as shown (usually an `A`/`CNAME` record).
