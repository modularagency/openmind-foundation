# Going live on openmind.foundation

Deployment target: Cloudflare Workers, D1 (`DB`), R2 (`MEDIA`),
`compatibility_date` 2026-12-11, custom domain `openmind.foundation`.

## Before you start

- `openmind.foundation` is an **active zone in the same Cloudflare account**
  you deploy to. If the nameservers still point elsewhere, change them first.
- The Worker is **Workers Paid** territory: the build is about **5.5 MB
  gzipped**, and the Free plan caps a Worker at 3 MB.
- Node 22+ and `npx wrangler login` completed.

```bash
npx wrangler login
npx wrangler whoami
```

## 1. Create the D1 database and R2 bucket

```bash
npx wrangler d1 create openmind-foundation-db
npx wrangler r2 bucket create openmind-foundation-media
```

The D1 command prints a `database_id`. Add it to the existing entry in
`wrangler.jsonc`:

```jsonc
"d1_databases": [
  {
    "binding": "DB",
    "database_name": "openmind-foundation-db",
    "database_id": "paste-the-uuid-here"
  }
],
```

R2 needs no ID; `bucket_name` `openmind-foundation-media` is already set.
If the resources already exist, `npx wrangler d1 list` and
`npx wrangler r2 bucket list` show them, and `npx wrangler d1 info
openmind-foundation-db` prints the UUID.

The adapter adds `SESSION` (KV) and `IMAGES` bindings at build time; the first
deploy provisions them. You do not create them by hand.

## 2. Verify the build

```bash
npm run build
npx wrangler deploy --dry-run
```

A healthy dry-run lists `DB`, `MEDIA`, `EMDASH_ROOMS`, `SESSION`, `IMAGES` and
`ASSETS`. Missing IDs are only a problem at real deploy time.

## 3. Deploy

```bash
npm run deploy
```

`wrangler.jsonc` already contains the custom-domain route, so a successful
deploy attaches `openmind.foundation`. If the zone is active, Wrangler creates
the DNS record. Verify under **Workers & Pages → openmind-foundation →
Settings → Domains & Routes**, or:

```bash
curl -I https://openmind.foundation
```

## 4. Set the worker secret

`EMDASH_ENCRYPTION_KEY` encrypts plugin settings stored in D1. Keep the value
from `.env` safe and stored separately; losing it makes encrypted plugin
settings unreadable.

```bash
grep '^EMDASH_ENCRYPTION_KEY=' .env | cut -d= -f2- \
  | npx wrangler secret put EMDASH_ENCRYPTION_KEY
```

Or run `npx wrangler secret put EMDASH_ENCRYPTION_KEY` and paste the value.
Set it **before** saving any encrypted plugin settings.

## 5. Complete setup on the live domain

Open:

```
https://openmind.foundation/_emdash/admin/
```

- The **first account created becomes the administrator**. Do this immediately
  after the first deploy.
- Choose whether to import the sample content. The site renders either way
  (starter content is the fallback), but the sitemap stays empty until entries
  are published.
- Create the passkey on **this** hostname. Passkeys only work on the domain that
  created them, so do not run setup on the `workers.dev` URL first.
- `server.url`/site origin is recorded at setup; `siteUrl` is already fixed to
  `https://openmind.foundation` in `astro.config.mjs` for production builds.

D1 migrations apply on the first request after deploy. The first load can take
a moment; a 503 during a large migration is expected and temporary. The
`bookings` table is created (or extended) automatically the first time a booking
request or Stripe webhook arrives, so there is no extra migration step.

## 6. www.openmind.foundation

Recommended: redirect `www` to the apex, so there is one canonical host.

In the Cloudflare dashboard for the `openmind.foundation` zone:

1. **DNS** → ensure a proxied record exists for `www` (a proxied CNAME to
   `openmind.foundation` is fine).
2. **Rules → Redirect Rules → Create rule**.
3. Name: `www to apex`. When incoming requests match: **Custom filter
   expression**, field **Hostname** equals `www.openmind.foundation`.
4. Then: **Dynamic redirect** to
   `concat("https://openmind.foundation", http.request.uri.path)`, status
   **301**, preserve query string on.

Do not attach `www` as a second custom domain unless you want both hosts to
serve the site; canonical tags point at the apex, but a redirect is cleaner.

## 7. Post-launch checks

```bash
curl -sI https://openmind.foundation | head -5
curl -s https://openmind.foundation/robots.txt
curl -s https://openmind.foundation/sitemap.xml | head -5
npx wrangler tail openmind-foundation
```

- `robots.txt` should say `Sitemap: https://openmind.foundation/sitemap.xml`.
- `<link rel="canonical">` on `/` should be `https://openmind.foundation/`.
- The sitemap index lists collection sitemaps once content is published.
- `wrangler tail` should show a `* * * * *` cron run and no uncaught errors.

## Rollback

`npx wrangler deployments list` then `npx wrangler rollback [deployment-id]`.
D1 migrations are not rolled back automatically; take a D1 export before
schema changes.
