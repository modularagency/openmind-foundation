# Open Mind Foundation Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A deployable Astro + EmDash site for openmind.foundation with a light M3 design system, a full homepage, and courses, AI tools and news editable as EmDash content types.

**Architecture:** EmDash's Cloudflare starter supplies the Worker entry point, D1/R2 adapters, cron trigger and React admin. We add our own layout, tokens, components and pages. Every content read goes through `src/lib/content.ts`, which maps EmDash entries to small view models and falls back to typed starter data when the collection is empty or the query fails, so the site renders before the first setup.

**Tech Stack:** Astro 7.5 (server output), `@astrojs/cloudflare` 14, `@emdash-cms/cloudflare` 1.7, `emdash` 1.7, React 19.2.4, TypeScript, Vitest, Wrangler 4.

**Spec:** `docs/superpowers/specs/2026-12-11-openmind-foundation-design.md`

## Global Constraints

- `compatibility_date` is exactly `2026-12-11`; no `nodejs_compat` flag.
- D1 binding `DB`, R2 binding `MEDIA`; Worker name `openmind-foundation`; route `openmind.foundation` with `custom_domain: true`.
- `output: "server"`. No `getStaticPaths()` for CMS content.
- Tokens (verbatim): background `#faf9f6`, surface-container-lowest `#ffffff`, surface-container-low `#f4f3ef`, surface-container `#eeece6`, surface-container-high `#e7e4dc`, on-surface `#18181b`, on-surface-variant `#474a52`, outline-variant `#d4d1c8`, primary `#0f5c4c`, on-primary `#ffffff`, primary-container `#c7ebe2`, on-primary-container `#042019`, secondary `#2b4c7e`, on-secondary `#ffffff`, secondary-container `#d8e2ff`, on-secondary-container `#091b38`. Shapes: small 8px, medium 16px, large 24px, full 9999px.
- Font: Plus Jakarta Sans, weights 400/500/600/700/800, Google Fonts, `display=swap`.
- Every button, badge and filter chip uses `border-radius: 9999px`.
- Footer disclosure, verbatim: `John Douglas MacKay trading as Open Mind Foundation`.
- Contact address: `hello@openmind.foundation`. No analytics, no tracking cookies.
- Seed copy is generic: no invented prices, accreditation, dates or partner claims.
- Page copy uses British English.

## Review Focus

- **Empty or un-migrated database:** first request before setup must render the homepage with starter content, never a 500.
- **Query failure:** a D1 error must degrade to starter content and log a warning, not throw.
- **Sparse entries:** entries with no image, no body, no `what_it_means` must render cards and detail pages without gaps or crashes.
- **Tool search input:** empty, uppercase, punctuation-only and no-match queries return sane results and an honest empty state.
- **Unknown slug:** `/courses/nope` and `/news/nope` must return the 404 page, not a 500.

---

### Task 1: Scaffold, clean, and configure

**Files:**
- Create: rest of the EmDash starter (copy from the scaffold), `wrangler.jsonc`, `astro.config.mjs`, `package.json`
- Delete: `src/pages/posts/`, `src/pages/category/`, `src/pages/tag/`, `src/pages/[slug].astro`
- Modify: `src/utils/site-identity.ts`

**Interfaces:**
- Produces: a project that runs `npm run build`; defaults `siteTitle` "Open Mind Foundation" and tagline "Plain-English AI and digital safety training".

- [ ] **Step 1: Move the scaffold into the repo**

Copy everything from the scaffold directory except `node_modules`, `.git`, `dist`, `.wrangler` into the project root (keep the existing `docs/`). Then `git init && git add -A && git commit -m "chore: scaffold EmDash cloudflare starter"`.

- [ ] **Step 2: Replace `wrangler.jsonc`**

Use the design's config verbatim: name `openmind-foundation`, `main "./src/worker.ts"`, `compatibility_date "2026-12-11"`, D1 `DB`/`openmind-foundation-db`, R2 `MEDIA`/`openmind-foundation-media`, the `EMDASH_ROOMS` durable object + `exports` block from the template, cron `* * * * *`, and `routes: [{ "pattern": "openmind.foundation", "custom_domain": true }]`.

- [ ] **Step 3: Update `astro.config.mjs`**

Add `site: "https://openmind.foundation"` and keep `output: "server"`, adapter, image settings, `react()`, `emdash({ database: d1(...), storage: r2(...) })`, `devToolbar: { enabled: false }`.

- [ ] **Step 4: Update `package.json`**

Set `"name": "openmind-foundation"`, keep `emdash.seed`, add scripts `test` (`vitest run`), `check` (`astro check`), `seed:validate` (`emdash seed seed/seed.json --validate`), keep `dev`/`build`/`deploy`/`typecheck`.

- [ ] **Step 5: Delete template sample routes**

Remove `src/pages/posts/`, `src/pages/category/`, `src/pages/tag/`, `src/pages/[slug].astro`. Keep `src/live.config.ts` and `src/worker.ts` unchanged.

- [ ] **Step 6: Set site identity defaults**

In `src/utils/site-identity.ts` change `DEFAULT_SITE_TITLE` to `"Open Mind Foundation"` and `DEFAULT_SITE_TAGLINE` to `"Plain-English AI and digital safety training"`.

- [ ] **Step 7: Verify**

Run: `npm run build`
Expected: exit 0, `dist/server/entry.mjs` exists.

- [ ] **Step 8: Commit**

```bash
git add -A && git commit -m "chore: configure openmind foundation on cloudflare"
```

---

### Task 2: Content types, starter data, and pure helpers

**Files:**
- Create: `src/lib/types.ts`, `src/data/starter-content.ts`, `src/lib/content-fallback.ts`, `src/lib/view-models.ts`, `src/lib/filter-tools.ts`, `vitest.config.ts`, `tests/content-fallback.test.ts`, `tests/view-models.test.ts`, `tests/filter-tools.test.ts`

**Interfaces:**
- Produces:
  - `type Pathway = "everyday" | "work" | "community"`, `CourseLevel = "beginner" | "confident" | "teaching"`, `ToolCategory = "everyday-help" | "writing" | "images-design" | "research-study" | "work-productivity" | "safety-privacy"`, `NewsTopic = "policy" | "safety" | "tools" | "research"`.
  - `interface CourseView { slug: string; title: string; summary: string; level: CourseLevel; pathway: Pathway; duration: string; format: "self-paced" | "live-online" | "in-person"; lessonCount: number; body?: unknown[] }`
  - `interface ToolView { slug: string; name: string; summary: string; category: ToolCategory; url: string; pricing: "free" | "freemium" | "paid"; costNote?: string; safetyNote?: string }`
  - `interface NewsView { slug: string; title: string; standfirst: string; topic: NewsTopic; readTime?: string; publishedAt?: string; body?: unknown[]; whatItMeans?: string }`
  - `withFallback<T>(entries: T[], starter: T[], label: string): T[]`
  - `loadWithFallback<T>(source: () => Promise<T[]>, starter: T[], label: string): Promise<T[]>` — awaits `source`, catches a rejection, warns, then applies `withFallback`.
  - `toCourseView(entry: { id: string; data: any }): CourseView`, `toToolView`, `toNewsView`
  - `filterTools(tools: ToolView[], category: ToolCategory | "all", query: string): ToolView[]`
  - `PATHWAY_LABELS`, `TOOL_CATEGORY_LABELS`, `TOOL_CATEGORIES`, `STARTER_COURSES` (3), `STARTER_TOOLS` (8), `STARTER_NEWS` (3)

- [ ] **Step 1: Write failing tests**

`tests/content-fallback.test.ts`: `withFallback([], STARTER_COURSES, "courses")` returns the starter array; `withFallback([one], STARTER_COURSES, "courses")` returns the one item; the empty case calls `console.warn` once with a message containing `courses`. `loadWithFallback(async () => { throw new Error("D1 down") }, STARTER_COURSES, "courses")` resolves to the starter array and warns without rejecting.

`tests/view-models.test.ts`: `toCourseView({ id: "x", data: { title: "T", summary: "S", level: "beginner", pathway: "work", duration: "4 lessons", format: "self-paced", lesson_count: 4 } })` maps to `lessonCount: 4`; a sparse entry (`{ id: "y", data: { title: "Only" } }`) yields `summary: ""`, `level: "beginner"`, `pathway: "everyday"`, `lessonCount: 0`, `duration: ""`, `format: "self-paced"`, and no throw.

`tests/filter-tools.test.ts`, against `STARTER_TOOLS`: category `all` + query `""` returns all 8; category `writing` returns only writing tools; query `"gramm"` (mixed case `"GRAMM"`) returns the Grammarly entry; query `"!!!"` returns `[]`; category `"safety-privacy"` with query `"zzz"` returns `[]`.

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test`
Expected: FAIL, modules not found.

- [ ] **Step 3: Implement the modules**

Run `npm install -D vitest` first. `withFallback` returns `entries.length > 0 ? entries : starter`, calling `console.warn(`[openmind] no published ${label}; using starter content`)` in the empty case. `loadWithFallback` wraps `source()` in try/catch, warns `[openmind] ${label} query failed; using starter content`, and returns `withFallback` of whatever it got. `filterTools` trims and lowercases the query, matches `name` or `summary` substring, and filters by category first. `to*View` map snake_case seed slugs to camelCase view fields with the defaults above. Starter data uses slugs that match the seed in Task 3; tools are ChatGPT (`work-productivity`), Google Gemini (`everyday-help`), Microsoft Copilot (`work-productivity`), Canva Magic Studio (`images-design`), Grammarly (`writing`), Perplexity (`research-study`), NotebookLM (`research-study`), DuckDuckGo AI Chat (`safety-privacy`). Courses: `first-hour-ai` (everyday), `ai-at-work` (work), `teaching-ai-safety` (community). News: `why-ai-makes-things-up` (research), `phone-settings-worth-changing` (safety), `what-ai-labels-mean` (tools). Add `vitest.config.ts` with `test: { environment: "node" }`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test`
Expected: 3 files, all passing.

- [ ] **Step 5: Commit**

```bash
git add src/lib src/data tests vitest.config.ts package.json
git commit -m "feat: add content view models, starter data and filtering"
```

---

### Task 3: EmDash content model and seed

**Files:**
- Modify: `seed/seed.json` (replace entirely)

**Interfaces:**
- Produces: collections `courses`, `ai_tools`, `news_posts` with the field slugs Task 2's mappers read; `primary` menu; site settings.

- [ ] **Step 1: Write the seed**

Three collections, each with `supports: ["drafts", "revisions", "preview", "search", "seo"]`, `titleField`, `urlPattern` (`/courses/{slug}`, `/tools/{slug}`, `/news/{slug}`).

`courses`: `title` (string, required, searchable), `summary` (text, required, searchable), `level` (select, `validation.options: ["beginner", "confident", "teaching"]`), `pathway` (select, `["everyday", "work", "community"]`), `duration` (string), `format` (select, `["self-paced", "live-online", "in-person"]`), `lesson_count` (integer), `cover` (image), `body` (portableText, searchable), `featured` (boolean, indexed).

`ai_tools`: `name` (string, required, searchable), `summary` (text, required, searchable), `category` (select, `["everyday-help", "writing", "images-design", "research-study", "work-productivity", "safety-privacy"]`), `url` (url, required), `pricing` (select, `["free", "freemium", "paid"]`), `cost_note` (string), `safety_note` (text), `logo` (image), `featured` (boolean, indexed).

`news_posts`: `title` (string, required, searchable), `standfirst` (text, required, searchable), `topic` (select, `["policy", "safety", "tools", "research"]`), `read_time` (string), `body` (portableText, searchable), `what_it_means` (text), `featured` (boolean, indexed).

Settings: title `Open Mind Foundation`, tagline `Plain-English AI and digital safety training`, timezone `Europe/London`, `postsPerPage` 12. Menu `primary`: Home `/`, Courses `/courses`, AI Tool Directory `/tools`, Scam Checker `/scam-checker`, News `/news`, For Educators `/for-educators`.

Content: the 3 courses, 8 tools and 3 news posts from Task 2, `status: "published"`, each with a short Portable Text `body` of 2–4 paragraphs. `featured: true` on the first course of each pathway, four tools and two news posts. No `$media`, no prices beyond `free`/`freemium`/`paid`, no dates claimed in copy.

- [ ] **Step 2: Validate the seed**

Run: `npm run seed:validate`
Expected: valid, no errors.

- [ ] **Step 3: Verify field options match the mappers**

Run: `node -e "const s=require('./seed/seed.json');for(const c of s.collections)console.log(c.slug,c.fields.map(f=>f.slug).join(','))"`
Expected: three lines listing exactly the slugs above.

- [ ] **Step 4: Commit**

```bash
git add seed/seed.json
git commit -m "feat: define courses, ai tools and news content types"
```

---

### Task 4: Design tokens and global styles

**Files:**
- Create: `src/styles/m3-tokens.css`, `src/styles/global.css`

**Interfaces:**
- Produces: `--md-sys-color-*`, `--md-sys-shape-corner-*`, `--md-sys-elevation-*`, `--space-*`, `--font-sans`; global classes `.btn`, `.btn--filled`, `.btn--tonal`, `.btn--outlined`, `.btn--text`, `.chip`, `.chip[aria-pressed="true"]`, `.badge`, `.card`, `.container`, `.section`, `.eyebrow`, `.skip-link`, `.visually-hidden`.

- [ ] **Step 1: Write `m3-tokens.css`**

`:root` with every colour from Global Constraints, names `--md-sys-color-background`, `-surface-container-lowest|low|` , `-surface-container`, `-surface-container-high`, `-on-surface`, `-on-surface-variant`, `-outline-variant`, `-primary`, `-on-primary`, `-primary-container`, `-on-primary-container`, `-secondary`, `-on-secondary`, `-secondary-container`, `-on-secondary-container`; add `--md-sys-color-surface: var(--md-sys-color-background)` and `--md-sys-color-outline: #8e918a`. Shapes and `--radius-pill: 9999px`. State layers `--state-hover: 0.08`, `--state-focus: 0.12`. Elevations: `--md-sys-elevation-1: 0 1px 2px rgb(24 24 27 / 0.06), 0 1px 3px rgb(24 24 27 / 0.08)`, `-2` and `-3` progressively softer. Spacing `--space-1: 4px` through `--space-16: 96px` (4, 8, 12, 16, 24, 32, 48, 64, 96). Type scale: `--text-display: clamp(2.25rem, 4vw + 1rem, 3.5rem)`, `--text-h1`…`--text-body`, `--text-label`. `--font-sans: "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif`.

- [ ] **Step 2: Write `global.css`**

Import the tokens. Reset box-sizing, set `html`/`body` colours and font, `line-height: 1.65`, antialiasing. `.btn` base: inline-flex, gap 8px, padding `0.75rem 1.5rem`, `border-radius: 9999px`, font-weight 600, 0.9375rem, border 1px solid transparent, transition, `:focus-visible` 2px outline offset 3px in primary. Variants: filled (primary bg / on-primary text), tonal (primary-container / on-primary-container), outlined (transparent / on-surface, `1px solid var(--md-sys-color-outline-variant)`), text. Hover uses `color-mix(in srgb, currentColor 8%, transparent)` overlay or a darker token. `.chip` mirrors `.btn--outlined` but compact (`0.5rem 1rem`, 0.875rem) with `aria-pressed="true"` switching to primary-container. `.badge` uses primary-container, 0.75rem, 600. `.card` uses surface-container-lowest, 16px radius, 1px outline-variant border, elevation-1, hover elevation-2 with `translateY(-2px)`. `.container` max-width 1120px, padding-inline clamp(20px, 5vw, 40px). `.section` padding-block clamp(48px, 8vw, 96px). `.skip-link` hidden until focus. `@media (prefers-reduced-motion: reduce)` disables transitions and transforms. Dark `color-scheme: light` on `:root`.

- [ ] **Step 3: Verify the tokens reach the bundle**

Run: `npm run build && grep -rl "md-sys-color-primary" dist/ | head -3`
Expected: at least one file listed.

- [ ] **Step 4: Commit**

```bash
git add src/styles && git commit -m "feat: add light material 3 design tokens and primitives"
```

---

### Task 5: Base layout, header and footer

**Files:**
- Modify: `src/layouts/Base.astro`
- Create: `src/components/SiteHeader.astro`, `src/components/SiteFooter.astro`, `src/components/Logo.astro`

**Interfaces:**
- Consumes: `resolveStarterSiteIdentity`, `getSiteSettingsWithCacheHint`, `getMenuWithCacheHint`, `EmDashHead`, `EmDashBodyStart`, `EmDashBodyEnd`.
- Produces: `<Base title pageTitle? description? image? canonical? content?>` used by every page.

- [ ] **Step 1: Rewrite `Base.astro`**

Keep the settings/menu fetch, cache hints and `createPublicPageContext` exactly as they are (they wire SEO, previews and the editing toolbar). Replace the template header with `<SiteHeader />`, wrap the slot in `<main id="main">`, and add `<SiteFooter />`. Head: charset, viewport, `<link rel="preconnect" href="https://fonts.googleapis.com">`, preconnect `fonts.gstatic.com` with `crossorigin`, the Plus Jakarta Sans stylesheet (`family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap`), `<link rel="stylesheet" href="../styles/global.css">` (import in frontmatter instead: `import "../styles/global.css";`), title, `<EmDashHead page={pageCtx} />`, `theme-color` `#faf9f6`, and `<link rel="icon" href="/favicon.svg" type="image/svg+xml">`. Body opens with skip link to `#main`, then `EmDashBodyStart`, header, main, footer, `EmDashBodyEnd`.

- [ ] **Step 2: Write `SiteHeader.astro`**

Sticky, `background: color-mix(in srgb, var(--md-sys-color-background) 92%, transparent)`, `backdrop-filter: blur(10px)`, 1px bottom border of outline-variant. Wordmark links to `/`: a 32px rounded-square mark with "OM" in primary-container, plus "Open Mind Foundation" text. Nav (`aria-label="Primary"`) links Courses `/courses`, AI Tool Directory `/tools`, Scam Checker `/scam-checker`, News `/news`, For Educators `/for-educators`; current page gets `aria-current="page"` via `Astro.url.pathname.startsWith(...)`. Actions: `Book a Class` `.btn .btn--filled` to `/book-a-class`, `Student Login` `.btn .btn--outlined` to `/_emdash/admin/`. Below 900px, a `<details class="menu">` with `<summary>` labelled "Menu" (visually-hidden text) containing the same links stacked; hide the inline nav/actions with CSS, not JS. Do not use the template's `LiveSearch`.

- [ ] **Step 3: Write `SiteFooter.astro`**

`background: var(--md-sys-color-surface-container-low)`, top border, `.container` with three columns (brand + one-line description; "Learn" links Courses/Tools/Scam Checker/News; "About" links For Educators/Book a Class/Contact/Privacy/Accessibility), a contact line `hello@openmind.foundation` as a mailto, then a bottom row: `© {year} Open Mind Foundation` and the verbatim disclosure `John Douglas MacKay trading as Open Mind Foundation`.

- [ ] **Step 4: Verify**

Run: `npm run build`
Expected: exit 0.

- [ ] **Step 5: Commit**

```bash
git add src/layouts src/components && git commit -m "feat: add base layout, header and footer"
```

---

### Task 6: Cards and section heading

**Files:**
- Create: `src/components/SectionHeading.astro`, `src/components/CourseCard.astro`, `src/components/NewsCard.astro`, `src/components/ToolTile.astro`

**Interfaces:**
- Consumes: `CourseView`, `NewsView`, `ToolView`, `PATHWAY_LABELS`, `TOOL_CATEGORY_LABELS`.
- Produces: `<CourseCard course={CourseView} />`, `<NewsCard post={NewsView} />`, `<ToolTile tool={ToolView} />`, `<SectionHeading eyebrow title intro? href? linkLabel? />`.

- [ ] **Step 1: Write the components**

`SectionHeading`: eyebrow (uppercase, letter-spacing 0.08em, 0.75rem, primary), h2 (`--text-h2`), optional intro paragraph (max 62ch, on-surface-variant), optional right-aligned text link.

`CourseCard`: anchor `.card` to `/courses/{slug}`; a 96px monogram tile whose background is primary-container for `everyday`, secondary-container for `work`, surface-container-high for `community`, containing the course initials (first letters of the first two words); `.badge` with `PATHWAY_LABELS[pathway]`; h3 title; summary clamped to 3 lines; footer row with `duration` and `{lessonCount} lessons` (omit when 0), plus level label. If a cover image is later added to `CourseView`, it replaces the tile; the tile is the default.

`NewsCard`: `.card` to `/news/{slug}`; topic badge, h3, standfirst clamped to 3 lines, footer with `readTime` and formatted `publishedAt` (omit missing values, no "Invalid Date").

`ToolTile`: `.card` with 40px category glyph tile (first letter of the tool name on surface-container), name, summary clamped to 3 lines, pricing badge (`Free`/`Freemium`/`Paid`), category label, and an external-link affordance; the whole tile links to `/tools` (directory) rather than sending visitors off-site from the homepage.

- [ ] **Step 2: Verify**

Run: `npm run build`
Expected: exit 0.

- [ ] **Step 3: Commit**

```bash
git add src/components && git commit -m "feat: add card components"
```

---

### Task 7: Tool directory with category filters

**Files:**
- Create: `src/components/ToolDirectory.tsx`, `src/pages/tools/index.astro`

**Interfaces:**
- Consumes: `ToolView`, `TOOL_CATEGORIES`, `TOOL_CATEGORY_LABELS`, `filterTools`.
- Produces: `<ToolDirectory tools={ToolView[]} searchable={boolean} />`; `/tools` page.

- [ ] **Step 1: Write `ToolDirectory.tsx`**

`"use client"` not needed in Astro. Props `{ tools, searchable = true }`. State: `category: ToolCategory | "all"` (default `"all"`), `query: string`. Render:
- When `searchable`: a labelled search input (`type="search"`, label "Search tools", placeholder "Search by name or what it does", 16px font to avoid iOS zoom) and a result count in `aria-live="polite"` ("Showing 8 tools").
- A `role="group" aria-label="Filter by category"` row of `<button type="button" class="chip" aria-pressed={...}>` for All plus each category, horizontally scrollable on mobile.
- A list of `<ToolTile>` results in a responsive grid (1 col < 640px, 2 < 1000px, 3 above).
- Empty state: "No tools match that search. Try a different word, or choose All." plus a "Clear filters" button.

Category and query both feed `filterTools`. No `useEffect`; derive on render.

- [ ] **Step 2: Write `/tools` page**

`loadTools()` from Task 9 (for now import `STARTER_TOOLS`; Task 9 swaps it), h1 "AI Tool Directory", intro explaining we only list tools we have looked at, honest "we are not paid to list these" line, `<ToolDirectory client:load tools={tools} />`, and a closing note on checking terms and not pasting personal data.

- [ ] **Step 3: Verify**

Run: `npm test` then `npm run build`
Expected: tests pass, build exit 0.

- [ ] **Step 4: Commit**

```bash
git add src/components/ToolDirectory.tsx src/pages/tools
git commit -m "feat: add filterable ai tool directory"
```

---

### Task 8: Spot the AI Scam checker

**Files:**
- Create: `src/lib/scam.ts`, `src/components/ScamChecker.tsx`, `src/pages/scam-checker.astro`, `tests/scam.test.ts`

**Interfaces:**
- Produces: `interface ScamScenario { id: string; channel: "text" | "email" | "call"; from: string; body: string; verdict: "scam" | "genuine"; signs: string[]; action: string }`, `SCAM_SCENARIOS` (4), `scoreAnswer(scenario, choice): boolean`, `summarise(answers: boolean[]): { correct: number; total: number; message: string }`.

- [ ] **Step 1: Write failing tests**

`tests/scam.test.ts`: `SCAM_SCENARIOS` has 4 entries, at least one `verdict: "genuine"`; `scoreAnswer(scenario, "scam")` is true when verdict is scam; `summarise([true,true,false,true])` returns `{ correct: 3, total: 4 }` and a message mentioning "3 of 4".

- [ ] **Step 2: Run to fail**

Run: `npm test`
Expected: FAIL, module not found.

- [ ] **Step 3: Implement `scam.ts`**

Four scenarios: (1) text about a held parcel and a £1.45 fee with a shortened link — scam, signs: urgency, small fee to get card details, unofficial link, action: track only via the courier's own app; (2) WhatsApp "Hi Mum, this is my new number, can you send £800" — scam, signs: new number, secrecy, payment to a stranger; (3) email from HMRC demanding gift cards — scam; (4) a genuine-looking note from a bank saying a statement is ready, no link, "open the app yourself" — genuine, with a sign explaining what real banks do. `summarise` returns `"You spotted 3 of 4. The one you missed is worth a second look."` when below total, and `"You spotted all 4."` otherwise.

- [ ] **Step 4: Write `ScamChecker.tsx`**

Props `{ scenarios?: ScamScenario[]; compact?: boolean }`. One card at a time: channel label, sender, message body in a chat-like block; two buttons "Looks like a scam" / "Seems genuine". After answering, reveal verdict ("That one is a scam" / "That one is genuine"), the `signs` list, the `action`, and "Next message" (or "Start again"). Track answers; show progress ("Message 2 of 4") and the `summarise` result at the end. Compact mode shows only the first scenario and a "Try all four" link to `/scam-checker`.

- [ ] **Step 5: Write `/scam-checker` page**

h1 "Spot the AI Scam", short intro ("Scams are getting better at sounding human. This takes two minutes."), `<ScamChecker client:load />`, and a "If you have already been caught" section linking to Action Fraud and Citizens Advice (`https://www.actionfraud.police.uk/`, `https://www.citizensadvice.org.uk/`), plus a note that no data leaves the browser.

- [ ] **Step 6: Run tests and build**

Run: `npm test && npm run build`
Expected: pass.

- [ ] **Step 7: Commit**

```bash
git add src/lib/scam.ts src/components/ScamChecker.tsx src/pages/scam-checker.astro tests/scam.test.ts
git commit -m "feat: add spot the ai scam exercise"
```

---

### Task 9: Content loading with fallback

**Files:**
- Create: `src/lib/content.ts`
- Modify: `src/pages/tools/index.astro`

**Interfaces:**
- Consumes: `getEmDashCollection`, `getEmDashEntry`, `withFallback`, `toCourseView`, `toToolView`, `toNewsView`, starter arrays.
- Produces: `loadCourses(limit?: number): Promise<CourseView[]>`, `loadTools(): Promise<ToolView[]>`, `loadNews(limit?: number): Promise<NewsView[]>`, `loadCourse(slug: string): Promise<CourseView | null>`, `loadNewsPost(slug: string): Promise<NewsView | null>`.

- [ ] **Step 1: Implement `content.ts`**

Each loader calls `loadWithFallback` with a function that runs the EmDash query and maps the entries, plus the matching starter array and label. Courses and tools order by `published_at: "desc"`; if EmDash rejects a boolean sort, do not add one. On a query `error`, the helper warns and returns the starter array instead of throwing. Detail loaders: query by slug, map on success; if the entry is missing or the query failed, look up `STARTER_COURSES`/`STARTER_NEWS` by slug and return that or `null`. Do not call `Astro.cache.set` inside these functions; pages handle cache hints.

- [ ] **Step 2: Swap `/tools` to `loadTools()`**

Replace the direct starter import.

- [ ] **Step 3: Verify**

Run: `npm run build`
Expected: exit 0. Confirm `grep -n "withFallback" src/lib/content.ts` shows all three loaders using it.

- [ ] **Step 4: Commit**

```bash
git add src/lib/content.ts src/pages/tools
git commit -m "feat: load content from emdash with starter fallback"
```

---

### Task 10: Homepage

**Files:**
- Modify: `src/pages/index.astro`

**Interfaces:**
- Consumes: all loaders, all components.

- [ ] **Step 1: Build the sections**

Frontmatter: `const [courses, tools, news] = await Promise.all([loadCourses(3), loadTools(), loadNews(3)])`.

1. **Hero**: eyebrow "Free · Beginner friendly · No jargon"; h1 "AI, without the fear."; paragraph "Short, friendly lessons that explain what AI actually does — and how to stay safe online. Built for people who never signed up for any of this."; CTAs "Start with the basics" (`/courses/first-hour-ai`) and "Check a suspicious message" (`/scam-checker`); trust line "No account needed to read. No jargon. Nothing sold to you." Right-hand visual: a soft surface-container card with three stacked "lesson" rows (number, title, duration) and a small "beginner" chip. No image asset.
2. **Pathways**: h2 "Where would you like to start?"; three `.card` links in a grid: "Everyday Basics & Online Safety" (`/courses?pathway=everyday`), "Practical Skills for Work" (`/courses?pathway=work`), "Teaching & Community Groups" (`/for-educators`); each with a one-line description and a "Start here →" text link.
3. **Featured Beginner Courses**: `SectionHeading` eyebrow "Courses", title "Start with something small", link "All courses →" `/courses`; grid of `<CourseCard>` for `courses`; if fewer than 3, no padding cards.
4. **AI Tool Directory preview**: `SectionHeading` eyebrow "Tool directory", title "Tools worth knowing, in plain English", link "Browse all tools →" `/tools`; `<ToolDirectory client:visible tools={tools} />` (compact: no tile count limit).
5. **Spot the AI Scam**: two-column section on surface-container-low: copy ("Would you spot it?" + explanation + CTA "Take the two-minute check") and `<ScamChecker client:visible compact />`.
6. **Latest News**: eyebrow "News", title "What's happening, without the waffle", link "All news →" `/news`; three `<NewsCard>`.
7. Closing band: "Not sure where to begin? Book a free class." with the filled pill to `/book-a-class`.

Wrap sections in `.section` and `.container`; alternate two sections with `surface-container-low` background for rhythm.

- [ ] **Step 2: Verify**

Run: `npm run build`
Expected: exit 0.

- [ ] **Step 3: Commit**

```bash
git add src/pages/index.astro
git commit -m "feat: build the openmind homepage"
```

---

### Task 11: Courses and news index + detail pages

**Files:**
- Create: `src/pages/courses/index.astro`, `src/pages/courses/[slug].astro`, `src/pages/news/index.astro`, `src/pages/news/[slug].astro`

**Interfaces:**
- Consumes: `loadCourses`, `loadCourse`, `loadNews`, `loadNewsPost`, `getSeoMeta`, `decodeSlug`, `PortableText`.

- [ ] **Step 1: Courses index**

h1 "Courses", intro, pathway filter chips implemented as links (`?pathway=everyday|work|community|all`) — server-side filtering, no island. Read `Astro.url.searchParams.get("pathway")`, filter `loadCourses()`, keep the chip `aria-current="page"` styling. Empty state: "No courses in this pathway yet."

- [ ] **Step 2: Course detail**

`decodeSlug(Astro.params.slug)`; `loadCourse(slug)`; `Astro.rewrite("/404")` when null. Render badge row (pathway, level, format), h1, summary, meta (duration, lesson count), `<PortableText value={course.body} />` when body exists, then a "Book a class" CTA. SEO via `getSeoMeta` only when an EmDash entry exists; for fallback content pass `title`/`description` directly to `<Base>`.

- [ ] **Step 3: News index and detail**

Mirror the courses pattern: index lists all posts newest-first with topic chips as links; detail renders standfirst, Portable Text body, a highlighted "What it means for you" panel when `whatItMeans` exists, and "More news" links. Unknown slug rewrites to 404.

- [ ] **Step 4: Verify**

Run: `npm run build`
Expected: exit 0.

- [ ] **Step 5: Commit**

```bash
git add src/pages/courses src/pages/news
git commit -m "feat: add course and news pages"
```

---

### Task 12: Static pages

**Files:**
- Create: `src/pages/for-educators.astro`, `src/pages/book-a-class.astro`, `src/pages/contact.astro`, `src/pages/privacy.astro`, `src/pages/accessibility.astro`
- Modify: `src/pages/404.astro`

**Interfaces:**
- Produces: every header/footer link resolves.

- [ ] **Step 1: Write the pages**

`for-educators`: h1 "For educators and community groups", what a session covers (3 bullets), formats (in person / online / train-the-trainer), "Book a class" CTA.
`book-a-class`: h1, what to expect, three-step "How it works" list, and a clear mailto CTA `Book a class` to `mailto:hello@openmind.foundation?subject=Class%20booking%20enquiry` with a note on response time (2 working days) and group size. No form backend.
`contact`: h1, `hello@openmind.foundation` mailto, what to include, and a note that we cannot give personal tech support by email.
`privacy`: plain-English sections — who we are (sole trader, disclosure line), what we collect (nothing by default; no analytics or tracking cookies; EmDash stores a session cookie for signed-in editors only), Google Fonts as the single third-party request, email you send us and how long we keep it, your rights and how to ask for deletion, last-updated date.
`accessibility`: target WCAG 2.2 AA, what has been done (contrast, keyboard, focus, reduced motion, semantic landmarks), known limitations (third-party admin UI), how to report a barrier via the contact address.
`404`: restyle with `.container`, h1 "We can't find that page", one line of help, links to Courses, Tools, Home.

- [ ] **Step 2: Verify links**

Run: `npm run build`
Expected: exit 0. Manually confirm the header's five links plus two pills, and every footer link, has a matching file/route.

- [ ] **Step 3: Commit**

```bash
git add src/pages
git commit -m "feat: add educators, booking, contact and legal pages"
```

---

### Task 13: Deployment readiness and editor handover

**Files:**
- Create: `docs/CONTENT-GUIDE.md`, `README.md` (replace template text)
- Modify: `package.json`, `wrangler.jsonc` (only if Step 2 finds a mismatch)

**Interfaces:**
- Produces: `npm run deploy`, documented first-run steps.

- [ ] **Step 1: Write `docs/CONTENT-GUIDE.md`**

Ten-minute guide: signing in at `/_emdash/admin/`, the three content types, adding a course (required fields, choosing level/pathway so filters work), adding a tool (category must be one of the six), adding news, uploading a cover image in the Media Library, publishing vs scheduling, and "the homepage shows the three newest/featured items — nothing else needs changing".

- [ ] **Step 2: Write `README.md`**

What the site is, stack, `npm install`, `npm run dev`, first-run setup (`npx wrangler login`, `npm run deploy`, open `https://openmind.foundation/_emdash/admin/`, complete setup — first account becomes admin), seeding behaviour (schema once on first request; sample content if chosen; fallback until then), scripts table, and the note that students do not log in yet.

- [ ] **Step 3: Verify deployment config**

Run: `npx wrangler deploy --dry-run`
Expected: exit 0, no missing-binding errors. Then `npx emdash doctor` and confirm no scheduler failure.

- [ ] **Step 4: Commit**

```bash
git add docs README.md package.json wrangler.jsonc
git commit -m "docs: add deployment and content editor guides"
```

---

### Task 14: End-to-end local verification

**Files:**
- Create: `tests/e2e-check.mjs` (a plain Node script, run manually; not part of `npm test`)

**Interfaces:**
- Consumes: a built site running under `wrangler dev` on port 8787.

- [ ] **Step 1: Build and start**

Run: `npm run build && npx wrangler dev --port 8787` (background).
Expected: ready on `http://localhost:8787`.

- [ ] **Step 2: Write and run the check script**

`tests/e2e-check.mjs` fetches `/`, `/courses`, `/courses/first-hour-ai`, `/tools`, `/news`, `/news/why-ai-makes-things-up`, `/scam-checker`, `/for-educators`, `/book-a-class`, `/privacy`, `/accessibility`, `/contact`; asserts each returns 200 and the HTML contains `Open Mind Foundation` and the disclosure line on `/`; asserts `/` contains "AI, without the fear." and the three pathway titles; asserts `/courses/nope` and `/news/nope` return 404 status (Astro rewrite) or the 404 page body. Print one line per route and exit 1 on any failure.

- [ ] **Step 3: Verify**

Run: `node tests/e2e-check.mjs`
Expected: all routes OK, exit 0.

- [ ] **Step 4: Check the rendered page by eye**

Open `http://localhost:8787` in a browser: hero, three pathway cards, course cards, tool filter buttons that respond, scam preview, news cards, footer disclosure. Check 375px width: nav collapses to Menu, no horizontal scroll.

- [ ] **Step 5: Final commit**

```bash
git add tests/e2e-check.mjs
git commit -m "test: add end-to-end route verification"
```
