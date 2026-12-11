# DECENTRALIZED

Drop 001 waitlist. A culture brand for the feeling of decentralization — why centralization fails, and what it means to keep power at the edge. Visitors preview the collection and leave an email. There is no cart and no checkout.

```bash
npm install
npm run dev
```

Production:

```bash
npm run build
npm start
```

## Waitlist endpoint

Signups POST JSON to `VITE_WAITLIST_ENDPOINT` when that variable is set. The body is:

```json
{
  "email": "fan@example.com",
  "item": "Matrix Tee / Signal",
  "size": "M",
  "source": "product",
  "submittedAt": "2026-12-12T15:00:00.000Z"
}
```

`item` and `size` are included only when someone asks to be notified about a specific piece and has a size selected. `source` is `hero`, `bottom`, or `product`.

The URL can be a Formspree form (`https://formspree.io/f/your-id`), a Google Apps Script web app that accepts JSON and returns CORS headers, or any webhook with the same contract.

Create `.env.local` in the project root (it stays uncommitted):

```bash
VITE_WAITLIST_ENDPOINT=https://formspree.io/f/your-id
```

Restart `npm run dev` after changing it. Vite only exposes variables that start with `VITE_`.

If `VITE_WAITLIST_ENDPOINT` is unset, the page still validates the email, confirms on screen, and stores the signup in this browser under `dz-waitlist-v1`. A failed request shows an error and does not claim the person joined.
