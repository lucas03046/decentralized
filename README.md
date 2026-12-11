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
