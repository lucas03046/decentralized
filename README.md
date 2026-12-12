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

Entries are stored in Postgres (PGlite locally). When both `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` are set, each signup also messages that chat. Otherwise Telegram is skipped.

**Telegram setup**
1. Create a bot with BotFather and set `TELEGRAM_BOT_TOKEN`.
2. Open your bot, send `/start` once.
3. Call `getUpdates` on the Bot API, copy `message.chat.id`.
4. Set that number as `TELEGRAM_CHAT_ID`. Both secrets are required — there is no default recipient.

## Vercel + custom domain

1. Import the GitHub repo in [Vercel](https://vercel.com/new) (or `npx vercel`).
2. Set environment variables:
   - `DATABASE_URL` — Postgres connection string (Neon / Supabase / Vercel Postgres)
   - `DATABASE_URL_UNPOOLED` — optional direct URL for migrations
   - `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` — for signup alerts
3. Deploy. The Vite app is served from `dist`; `POST /api/waitlist` runs as a serverless function.
4. In the Vercel project → **Settings → Domains**, add your domain and point DNS as shown (usually an `A`/`CNAME` record).
