# Open Mind Foundation

The public site for [openmind.foundation](https://openmind.foundation): free,
plain-English AI literacy and digital safety guidance.

Built with **Astro** and **EmDash** (an Astro-native CMS), deployed to
**Cloudflare Workers** with **D1** for content and **R2** for media.

## Quick start

```bash
npm install
npm run dev          # http://localhost:4321
```

The admin panel is at `http://localhost:4321/_emdash/admin/`. On a fresh
database the first visit runs the setup wizard.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Astro dev server with the admin panel |
| `npm run build` | Production build (Cloudflare adapter) |
| `npm run preview` | Serve the built Worker locally with `wrangler dev` |
| `npm run deploy` | Build, then `wrangler deploy` |
| `npm run check` | Astro + TypeScript diagnostics |
| `npm test` | Vitest unit tests |
| `npm run seed:validate` | Validate `seed/seed.json` |
| `npm run seed` | Apply the seed to a local SQLite database |
| `npm run article:generate -- --dry-run` | Generate and validate a daily article with OpenRouter without writing |

## Content

Courses, AI tools and news are EmDash collections defined in
`seed/seed.json`, with starter entries so the site renders immediately.
Editors add and update content in the admin panel — see
[docs/CONTENT-GUIDE.md](docs/CONTENT-GUIDE.md).

If a collection is empty or the database is not reachable, `src/lib/content.ts`
falls back to the typed starter data in `src/data/starter-content.ts`. That is
why the site works before setup.

## First deploy

Full checklist with the exact commands: [docs/deploy.md](docs/deploy.md).
Payments and Stripe setup: [docs/payments.md](docs/payments.md).
Helper chat setup: [docs/chat.md](docs/chat.md).
Daily OpenRouter article workflow: [docs/article-automation.md](docs/article-automation.md).


The Worker, D1 and R2 bindings are configured in `wrangler.jsonc`
(`compatibility_date` 2026-12-11, D1 binding `DB`, R2 binding `MEDIA`, route
`openmind.foundation`). Wrangler creates the named resources on first deploy.

```bash
npx wrangler login
npm run build
npx wrangler deploy
```

The first deploy provisions the D1 database, R2 bucket, the `SESSION` KV
namespace and the `IMAGES` binding automatically.

Then:

1. Open `https://openmind.foundation/_emdash/admin/`.
2. Complete the setup wizard immediately. **The first account created becomes the
   administrator** — do this immediately after deploying.
3. Tick the box to include sample content if you want the seeded courses,
   tools and news. The homepage renders either way.
4. Upload the `EMDASH_ENCRYPTION_KEY` from `.env` as a Worker secret:

   ```bash
   npx wrangler secret put EMDASH_ENCRYPTION_KEY
   ```

5. Publish a test entry and confirm it appears on the site.

`openmind.foundation` must already be an active zone in the same Cloudflare
account. To test before the domain is ready, remove the `routes` block and use
the `workers.dev` address. Complete setup on whichever address you intend to
use: passkeys only work on the hostname where they were created.

The built Worker is roughly 5.6 MB compressed (EmDash's admin panel is most of
it). Cloudflare's Free plan caps Worker size at 3 MB, so deploy this on the
**Workers Paid** plan.

## Notes

- The homepage hero and section copy live in `src/pages/index.astro`, not in
  the CMS. Editable hero copy is a possible follow-up.
- "Student Login" points at the EmDash admin sign-in. There is no separate
  learner account system yet.
- No analytics or tracking cookies are used. See `/privacy`.
- Design system: [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) is the canonical,
  non-negotiable specification for every page and component. Tokens live in
  `src/styles/tokens.css`; shared primitives live in `src/styles/global.css`;
  provenance and M3 mapping are in [docs/material-tokens.md](docs/material-tokens.md).

## Troubleshooting

`npx emdash doctor` reports `database: not found … run "emdash init"`. That
check looks for a local SQLite file; this project runs on D1, so the failure is
expected. The check that matters is `scheduler wiring`, which should pass.
