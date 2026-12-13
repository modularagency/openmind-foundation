# Open Mind Foundation — agent notes

Astro 7 + EmDash 1.7 CMS on Cloudflare Workers (D1 `DB`, R2 `MEDIA`).
Public site for openmind.foundation: beginner AI literacy and digital safety.

## Commands

```bash
npm run dev            # Astro dev server + admin at /_emdash/admin/
npm run build          # production build
npm test               # Vitest unit tests (pure logic only)
npm run check          # astro check (expect 0 errors)
npm run seed:validate  # validate seed/seed.json
npm run seo:audit      # crawl local routes and check titles, descriptions, canonicals, robots and sitemap
npx wrangler deploy --dry-run
```

## Where things live

| Path | Purpose |
| --- | --- |
| `seed/seed.json` | Content model + starter entries (courses, ai_tools, news_posts) |
| `src/lib/types.ts` | View-model types and label maps |
| `src/lib/content.ts` | EmDash queries with starter-content fallback |
| `src/data/starter-content.ts` | Typed fallback data (mirrors the seed) |
| `src/lib/view-models.ts` | Entry → view mapping |
| `src/styles/tokens.css` | Light M3 tokens, 4px grid, type scale (the only colour source) |
| `src/styles/global.css` | Primitives: `.btn`, `.chip`, `.badge`, `.card` |
| `src/components/` | Header, footer, cards, ToolDirectory.tsx, ScamChecker.tsx |
| `src/pages/` | All routes, server-rendered |
| `docs/CONTENT-GUIDE.md` | Editor handover guide |

## Rules

- Content pages are server-rendered (`output: "server"`). No `getStaticPaths()`
  for CMS content.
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
- Contact address is `hello@openmind.foundation`.
