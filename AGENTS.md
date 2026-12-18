# Open Mind Foundation — agent notes

Astro 7 + EmDash 1.7 CMS on Cloudflare Workers (D1 `DB`, R2 `MEDIA`).
Public site for openmind.foundation: beginner AI literacy and digital safety.

**Mandatory design system:** read [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) before
creating or editing any page, component, stylesheet, card, copy block or
metadata field. It is the canonical, non-negotiable repository-wide design
specification; do not improvise tokens, type scales, gutters, card patterns,
motion or layouts. The governing principle is
[Visual Hierarchy, Page Balance & Typographic Discipline](DESIGN_SYSTEM.md#visual-hierarchy-page-balance--typographic-discipline):
one alignment axis per band, literal single H1 capped at `--om-heading-max`,
clear heading step-down, zero bold, no eyebrows, unit-derived type/leading/
tracking/measures/pill padding, single-line action pills, compact padding below
dense-grid gutters, stretched-link cards and reduced-motion-safe choreography.
Use `src/styles/tokens.css` and `src/styles/global.css` utilities first.

## Commands

```bash
npm run dev            # Astro dev server + admin at /_emdash/admin/
npm run build          # production build
npm test               # Vitest unit tests (pure logic only)
npm run check          # astro check (expect 0 errors)
npm run seed:validate  # validate seed/seed.json
npm run cms:validate   # alias for seed validation (same EmDash check)
npm run design:validate # coupled rhythm, ratio, sticky rail, eyebrow and reduced-motion checks
npm run lint:articles  # audit article prose (bullets, paragraph ceiling, rhythm, slop, meta, UK English)
npm run seed           # apply seed to the local EmDash database (skips existing slugs)
npm run seed:update    # upsert seed/seed.json locally, overwriting existing slugs
npm run publish:article -- <slug>  # lint → validate → remote D1 upsert → deploy → verify live
npm run deploy         # build + wrangler deploy
npm run seo:audit      # crawl local routes and check titles, descriptions, canonicals, robots and sitemap
npx wrangler deploy --dry-run
```

## Where things live

| Path | Purpose |
| --- | --- |
| `DESIGN_SYSTEM.md` | Canonical repository-wide design system specification |
| `seed/seed.json` | Content model + starter entries (courses, ai_tools, news_posts) |
| `src/lib/types.ts` | View-model types and label maps |
| `src/lib/content.ts` | EmDash queries with starter-content fallback |
| `src/data/starter-content.ts` | Typed fallback data (mirrors the seed) |
| `src/lib/view-models.ts` | Entry → view mapping |
| `src/styles/tokens.css` | Canonical `--om-*` design tokens, 4px grid, type scale (the only colour source) |
| `src/styles/global.css` | Primitives: `.btn`, `.chip`, `.badge`, `.card`, `.om-card-link` |
| `src/components/` | Header, footer, cards, ToolDirectory.tsx, ScamChecker.tsx |
| `src/pages/` | All routes, server-rendered |
| `.opencode/skills/ui-ux-pro-max/` | Project-installed UI/UX Pro Max lookup skill (reference only; local rules win) |
| `docs/CONTENT-GUIDE.md` | Editor handover guide |

## Rules

- Content pages are server-rendered (`output: "server"`). No `getStaticPaths()`
  for CMS content.
- Follow `DESIGN_SYSTEM.md` exactly in every edit: literal page titles, zero
  bold formatting, no eyebrow labels, `--om-heading-max` ceiling, 1440px
  editorial container with 24/48/80px gutters, `.om-card-interactive` +
  `.om-card-link` stretched cards, stable two-column layouts, reduced-motion
  scroll choreography and the approved news/masonry pattern.
- Use the coupled `--u: 8px` rhythm contract: gutters, card padding, section
  gaps and parallax caps are multiples of `--u`; compact card padding stays
  below dense-grid gutters; editorial measure clamps to 60ch–65ch; secondary
  headings derive at `1.25x` from `--om-reference-heading-size`. New
  asymmetric two-column sections use `.om-split` + `.om-sticky-rail`. Run
  `npm run design:validate` after layout or motion changes.
- `ui-ux-pro-max` (installed at `.opencode/skills/ui-ux-pro-max/`) is a
  reference-only lookup tool for targeted typography pairings, accessibility
  checks and layout audits. It never overrides `DESIGN_SYSTEM.md`, Maxwell voice
  rules, literal page titles, zero bold formatting, no eyebrow labels, 80px
  desktop gutters, stretched-link cards or Cloudflare routing (Cairn Financial
  Planning → `contact@cairnfp.co.uk` / account `21d0fad97e076956059dcb6cd85c261a`;
  everything else → `modularagency@gmail.com` / account
  `b2b0808a65850dbcdc87ffc17aa9f909`). Never persist `design-system/` MASTER
  files or adopt generic SaaS copy, palettes or tokens from it.
- Page H1s and browser titles are plain, literal, factual page names with no
  taglines, puns or questions (for example "AI Glossary", "Scam Checker",
  "Courses", "OpenMind™ News", "About OpenMind Foundation"). The `<title>` and
  OpenGraph title mirror the H1; the meta description is a factual summary.
  See `DESIGN_SYSTEM.md` and `docs/CONTENT-GUIDE.md`.
- Read content through `src/lib/content.ts`, never `getEmDashCollection`
  directly in a page, so empty-database fallback keeps working.
- Keep view-model mapping in `view-models.ts`; components take `CourseView`,
  `ToolView`, `NewsView`, not raw entries.
- Seed field slugs are stable once deployed. Add new fields; do not rename.
- Colours come from `tokens.css`. Do not hard-code hex values in components.
- Spacing uses the 4px scale (`--space-*`, `--grid-gap`, `--card-padding`); no ad-hoc rem values.
- Buttons, badges and chips are pills (`border-radius: 9999px`).
- British English in visible copy. Never invent prices, accreditation or
  partner claims.
- Article copy uses UK English spelling and terminology throughout (headings,
  body, meta titles/descriptions, alt text, image titles) — `-ise`/`-isation`,
  `colour`, `centre`, `analyse`, `£`, UK date order when written out — except
  verbatim quotes, proper names, and code/identifiers.
- Article prose keeps most paragraphs to 1–3 sentences (roughly 35–65 words); no
  paragraph over 75 words or 4+ sentences (linter `paragraph-length` FAIL,
  `paragraph-sentences` WARN). Break multi-point explanations into short paragraphs.
- Deliberately mix sentence lengths (short 4–10, medium 12–20, occasional 22–28
  words); never write three consecutive sentences within 4 words of each other
  (`monotone-rhythm` WARN).
- Every article includes at least one grounded editorial observation, practical
  judgement or documented real-world experience (from project/author context, never
  invented — use `[NEEDS HUMAN: add personal example/take]` when a personal story
  would elevate the piece).
- Every article edit runs `npm run lint:articles` (or
  `npm run lint:articles -- --slug <slug>`) and must pass with zero FAILs; stop
  immediately on any FAIL or error.
- Once an article's audit gate passes (zero FAILs) and `npm run seed:validate` /
  `npm run build` succeed, publish with `npm run publish:article -- <slug>` (lint →
  validate → remote D1 upsert → `npm run deploy` → live verification) or the equivalent
  manual steps. Update the target data/database (remote D1/EmDash where applicable),
  upserting/overwriting existing slugs rather than skipping them (`npm run seed` only
  updates local `data.db` and skips existing slugs). `git add` only the changed
  article/seed/asset files for this task, never `git add -A` or unrelated dirty files;
  commit if appropriate and push if a remote exists. Purge or bypass cache if needed and
  verify the live URL before finishing. Report the publish/deploy status (commit hash or
  status, build/seed result, remote D1 update, deploy status, live URL) in the final
  summary.
- Contact address is `hello@openmind.foundation`.
