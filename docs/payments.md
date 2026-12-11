# Payments and bookings

Stripe Checkout for paid workplace workshops. Community sessions stay free and
are booked by email. Card data never touches this site: learners are redirected
to Stripe-hosted Checkout or a Stripe Payment Link.

## What is in the repo

| File | Purpose |
| --- | --- |
| `src/lib/payments.ts` | Tier config, env resolution, Checkout session creation |
| `src/lib/stripe-signature.ts` | Web Crypto HMAC verification of `Stripe-Signature` |
| `src/lib/bookings.ts` | Idempotent `bookings` table helper and insert |
| `src/pages/api/checkout.ts` | `POST /api/checkout` — creates a session or redirects to a link |
| `src/pages/api/stripe-webhook.ts` | `POST /api/stripe-webhook` — verifies and records payments |
| `src/pages/book.astro` | Booking options and payment buttons |
| `src/pages/booking/success.astro` | Return page for completed payments |

The paid tier is hidden unless it is configured, so the site works before
Stripe is switched on.

## Enable the workplace workshop

Set **one** of these per tier, then the page shows it:

```bash
# Easiest: a Stripe Payment Link (no secret key needed)
npx wrangler secret put STRIPE_PAYMENT_LINK_WORKPLACE
# value: https://buy.stripe.com/...

# Or a Stripe Price (GBP, created in the Stripe dashboard)
npx wrangler secret put STRIPE_PRICE_WORKPLACE
# value: price_...

# Or a fixed amount in pence, charged as GBP
npx wrangler secret put STRIPE_AMOUNT_WORKPLACE
# value: 15000  (= £150.00)
```

`STRIPE_PRICE_*` and `STRIPE_AMOUNT_*` also need `STRIPE_SECRET_KEY`.
`STRIPE_PAYMENT_LINK_*` does not.

To add another tier, append to `PAID_TIERS` in `src/lib/payments.ts` with its
own env names. The browser only posts a tier id; prices are resolved server-side
so they cannot be tampered with.

## Required Worker secrets

```bash
npx wrangler secret put STRIPE_SECRET_KEY        # sk_live_... or sk_test_...
npx wrangler secret put STRIPE_WEBHOOK_SECRET    # whsec_...
```

## Stripe webhook

In the Stripe dashboard → Developers → Webhooks → Add endpoint:

- URL: `https://openmind.foundation/api/stripe-webhook`
- Events: `checkout.session.completed` and
  `checkout.session.async_payment_succeeded`
- Copy the signing secret into `STRIPE_WEBHOOK_SECRET`.

The handler verifies the signature with HMAC-SHA256 over
`timestamp.rawBody` using Web Crypto (Workers-compatible), enforces a 300-second
tolerance, and ignores other event types. It returns 400 for bad signatures and
503 when the secret is missing.

Bookings are written to D1 with an idempotent
`CREATE TABLE IF NOT EXISTS bookings` before each insert, so a webhook on a
fresh database does not fail. `INSERT OR IGNORE` on `stripe_session_id` makes
retries safe. To pre-create the table yourself:

```sql
CREATE TABLE IF NOT EXISTS bookings (
  id TEXT PRIMARY KEY,
  stripe_session_id TEXT NOT NULL UNIQUE,
  stripe_event_id TEXT,
  tier TEXT,
  amount_total INTEGER,
  currency TEXT,
  customer_email TEXT,
  payment_status TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

## Local testing

1. Put test values in `.env` (used by `astro dev`) or `.dev.vars` (used by
   `wrangler dev`); both are gitignored:

   ```
   STRIPE_SECRET_KEY=sk_test_...
   STRIPE_WEBHOOK_SECRET=whsec_...
   STRIPE_AMOUNT_WORKPLACE=15000
   ```

2. Forward webhooks with the Stripe CLI:

   ```bash
   stripe listen --forward-to localhost:4321/api/stripe-webhook   # astro dev
   stripe listen --forward-to localhost:8787/api/stripe-webhook   # wrangler dev
   ```

3. Use test card `4242 4242 4242 4242`, any future expiry and any CVC.

Without any Stripe env, `/book` shows only the free option,
`POST /api/checkout` returns you to `/book?unavailable=1`, and the webhook
answers 503. Nothing else breaks, including `/_emdash/admin/`.

## Deploy sequence

```bash
npm run build
npx wrangler deploy
npx wrangler secret put STRIPE_SECRET_KEY
npx wrangler secret put STRIPE_WEBHOOK_SECRET
```

Secrets are read at runtime; changing one does not require a rebuild.
`process.env` is populated on Workers at this `compatibility_date`, and
`Astro.locals.runtime.env` is used as the primary source.

## Security notes

- No card fields, no card data in D1.
- Success/cancel URLs are built from the canonical origin, not user input.
- Payment Links are only accepted over HTTPS on a `stripe.com` host.
- Webhook signatures are checked before the body is parsed or stored.
- The webhook returns 5xx when D1 is unavailable so Stripe retries; the insert
  itself is idempotent.
