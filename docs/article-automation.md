# Daily article automation

OpenMind Foundation can generate one new news article each day using the
OpenRouter chat completions API, validate it, commit it and deploy the site.
The workflow runs entirely in GitHub Actions and does not depend on local
machines or local inference servers.

## Files

| File | Purpose |
| --- | --- |
| `.github/workflows/daily-article.yml` | Daily schedule (`0 7 * * *`) and manual dry-run/dispatch workflow |
| `scripts/generate-article.mjs` | Calls OpenRouter, validates the generated article, writes `seed/seed.json` and updates the ledger |
| `scripts/article-ledger.json` | Tracks covered slugs, titles, topics and angles so each run picks a fresh angle |
| `scripts/audit-articles.mjs` | Existing editorial linter run by the workflow |
| `scripts/publish-article.mjs` | Existing publish chain: lint → seed validate → remote D1 upsert → deploy → live verify |

## Repository secrets

Add these in **GitHub → Settings → Secrets and variables → Actions**:

| Secret | Required | Purpose |
| --- | --- | --- |
| `OPENROUTER_API_KEY` | Yes | OpenRouter API key used by `scripts/generate-article.mjs` |
| `CLOUDFLARE_API_TOKEN` | Yes | Modular Cloudflare account token used for remote D1 and Worker deploy |

The workflow pins `CLOUDFLARE_ACCOUNT_ID` to OpenMind's Modular account
(`b2b0808a65850dbcdc87ffc17aa9f909`) and fails closed if the token resolves to
Cairn Financial Planning or any other account.

Optional repository variable: `OPENROUTER_MODEL` (defaults to
`openrouter/free`). The script also retries and falls back across free `:free`
OpenRouter models on `429` and temporary upstream errors.

## How the generator works

1. Reads existing coverage from `seed/seed.json` and
   `scripts/article-ledger.json`.
2. Chooses the least-covered topic (or a manual `--topic` override) and a fresh
   suggested angle that does not overlap existing titles or angles.
3. Calls OpenRouter with Maxwell's editorial rules and OpenMind's audience,
   tone and topic guidance.
4. Validates the JSON response before writing: schema keys, title/standfirst
   lengths, slug/topic/angle uniqueness, paragraph limits, heading count,
   single bullet-list ceiling, UK English, banned phrases, word count and
   Portable Text structure.
5. Appends the new entry to `seed/seed.json` and records it in
   `scripts/article-ledger.json`.
6. The workflow runs `lint:articles --slug`, `seed:validate`, `astro check`,
   unit tests and a production build, then commits the two changed files.
7. `npm run publish:article -- <slug>` upserts the entry into remote D1,
   deploys the Worker and verifies the live URL.

## Manual run

Run a dry run from **Actions → Daily article → Run workflow** with `dry_run`
enabled. The `topic` input defaults to `auto`; pick a topic to override the
least-covered selection. To generate locally (writes files):

```bash
OPENROUTER_API_KEY=... node scripts/generate-article.mjs
# or
OPENROUTER_API_KEY=... npm run article:generate -- --dry-run
```
