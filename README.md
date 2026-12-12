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

Entries are stored in Postgres (PGlite locally). When `TELEGRAM_BOT_TOKEN` is set, each signup also messages Telegram. Without the token, the server logs a mock line instead.

**Telegram setup**
1. Create a bot with [@BotFather](https://t.me/BotFather), copy the token → `TELEGRAM_BOT_TOKEN`.
2. Open your bot in Telegram and send `/start` (required once).
3. Open `https://api.telegram.org/bot<TOKEN>/getUpdates`, find `message.chat.id` (a number like `123456789`).
4. Set that number as `TELEGRAM_CHAT_ID`. Do not use `@username` for private DMs — the Bot API only accepts `@channelusername` for public channels.

## Vercel + custom domain

1. Import the GitHub repo in [Vercel](https://vercel.com/new) (or `npx vercel`).
2. Set environment variables:
   - `DATABASE_URL` — Postgres connection string (Neon / Supabase / Vercel Postgres)
   - `DATABASE_URL_UNPOOLED` — optional direct URL for migrations
   - `TELEGRAM_BOT_TOKEN` — for Telegram alerts to `@lucasios`
3. Deploy. The Vite app is served from `dist`; `POST /api/waitlist` runs as a serverless function.
4. In the Vercel project → **Settings → Domains**, add your domain and point DNS as shown (usually an `A`/`CNAME` record).
