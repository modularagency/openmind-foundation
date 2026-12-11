# Open Mind Foundation — site design

Date: 2026-12-11
Status: awaiting approval

## Intent

A public hub that takes the fear out of AI for ordinary people in the UK: short
beginner courses, a plain-English AI tool directory, a scam-spotting exercise,
and calm news. It must feel like a friendly adult-education centre, not a
Silicon Valley product page. Content is edited by a non-developer through the
EmDash admin panel.

## Goals

- A working Astro + EmDash site on Cloudflare Workers (D1 + R2) for
  openmind.foundation, deployable with `npm run build` then `npx wrangler deploy`.
- A light Material Design 3 token system, Plus Jakarta Sans, pill-shaped
  buttons/badges/chips, generous whitespace.
- Homepage with header, hero + 3 pathway cards, featured courses, filterable
  tool directory, scam-check preview, latest news, footer with the sole-trader
  disclosure.
- Courses, AI tools and news are real EmDash collections, seeded with starter
  entries so the site renders correctly on first load, and editable in the
  admin panel afterwards.
- Every public page works (no dead nav links).

## Non-goals (v1)

- Student accounts, course progress, video hosting, payments.
- Dark mode. Tokens are light-only; the file is structured so dark can be added.
- A CMS-editable homepage hero. Hero and section copy live in code this round;
  a `pages` collection with blocks can come later.
- A full scam-message library. The checker ships with four curated examples.
- Importing real news feeds. News is authored in the admin panel.

## Anti-goals

- Anything that reads as hype: gradient hero, "revolutionise", stock AI robots.
- Dense enterprise chrome, tiny type, low-contrast grey-on-grey.
- Editors needing a developer to add a course, tool or article.

## Constraints

- Node 22.23.4+ (local Node is 26.13.0), npm 11.
- `compatibility_date: 2026-12-11`. Node compat is on by default from
  2026-08-04, so `nodejs_compat` is not needed.
- EmDash binding names are fixed by its adapters: D1 `DB`, R2 `MEDIA`.
- Astro `output: "server"`; content queries run per request, so publishing in
  the admin shows on the next render.

## Approaches considered

1. **EmDash Marketing template, restyled.** Fastest to a long landing page, but
   it brings its own section/block architecture and typography that we would
   spend longer removing than building. Rejected.
2. **Hand-built Astro pages on top of the EmDash Cloudflare *starter*
   template** (chosen). Starter gives the Worker entry point, cron trigger,
   D1/R2 wiring and the React admin with almost no design opinions. We own the
   M3 system outright and keep the content model explicit in `seed/seed.json`.
3. **Static Astro site, no CMS.** Rejected: the stated requirement is editing
   courses/tools/news in the admin panel.

Content modelling choice: **`select` fields for level, pathway, tool category
and news topic**, not taxonomies. Editors get a dropdown and cannot create a
category typo that breaks a filter; the homepage filter reads distinct values.
Taxonomies remain the upgrade path if archive pages by category are wanted.

## The build

### 1. Scaffold and clean up

`npm create emdash@latest -- . --template cloudflare:starter --yes` (scaffold
into the project root, which is empty), then remove template sample content we
do not use and adopt our layout, tokens and pages. Keep the generated Worker
entry point, adapter config, admin and cron wiring.

### 2. Design system

`src/styles/m3-tokens.css` holds:

- Surfaces: `background #faf9f6`, `surface-container-lowest #ffffff`,
  `surface-container-low #f4f3ef`, `surface-container #eeece6`,
  `surface-container-high #e7e4dc`, `on-surface #18181b`,
  `on-surface-variant #474a52`, `outline-variant #d4d1c8`.
- Accents: `primary #0f5c4c` / `on-primary #ffffff` /
  `primary-container #c7ebe2` / `on-primary-container #042019`;
  `secondary #2b4c7e` / `on-secondary #ffffff` /
  `secondary-container #d8e2ff` / `on-secondary-container #091b38`.
- Shapes: `--md-sys-shape-corner-small: 8px`, `medium: 16px`, `large: 24px`,
  `full: 9999px`.
- Derived but unspecified: state-layer opacities (hover 8%, focus 12%), three
  soft elevation levels, a 4px spacing scale, and a type scale tuned for Plus
  Jakarta Sans (display 3.25rem/1.08 → body 1.0625rem/1.65).

`src/styles/global.css` imports the tokens and defines the shared primitives:
`.btn` (filled / tonal / outlined / text), `.chip`, `.badge`, `.card`,
section rhythm, focus-visible ring, `prefers-reduced-motion`. All pills use
`border-radius: 9999px`.

`Plus Jakarta Sans` (400/500/600/700/800) loads from Google Fonts in the base
layout with preconnect and `display=swap`, and is applied to `html` and form
controls.

### 3. Content model (`seed/seed.json`)

Three collections plus a `primary` menu and site settings.

**courses** — `/courses/{slug}`, supports drafts/revisions/search/seo,
titleField `title`.
`title` (string, req), `summary` (text, req), `level`
(select: beginner | confident | teaching), `pathway`
(select: everyday | work | community), `duration` (string, e.g. "4 short
lessons"), `format` (select: self-paced | live-online | in-person),
`lesson_count` (integer), `cover` (image), `body` (portableText),
`featured` (boolean, indexed).

**ai_tools** — `/tools/{slug}`, titleField `name`.
`name` (string, req), `summary` (text, req), `category` (select: everyday-help |
writing | images-design | research-study | work-productivity | safety-privacy),
`url` (url, req), `pricing` (select: free | freemium | paid), `cost_note`
(string), `safety_note` (text), `logo` (image), `featured` (boolean, indexed).

**news_posts** — `/news/{slug}`, titleField `title`.
`title` (string, req), `standfirst` (text, req), `topic`
(select: policy | safety | tools | research), `read_time` (string),
`body` (portableText), `what_it_means` (text), `featured` (boolean, indexed).

**Seed content:** 3 courses (one per pathway, all beginner-level), 8 tools
spread across categories, 3 news posts, `settings` (title "Open Mind
Foundation", tagline, timezone `Europe/London`), and a `primary` menu mirroring
the header.

**How the seed reaches D1.** EmDash inlines `seed/seed.json` at build time and
applies the schema, structure and (if the administrator ticks the box) sample
content once, on the first request after deploy. It never re-applies content on
later deploys, so an editor's changes are not overwritten. There is no separate
migration job, and `npx emdash seed` targets local SQLite, not D1. Consequence:
if sample content is declined during setup, the site still renders from the
fallback layer below, and publishing any entry takes precedence immediately.

**Seed images.** No binary media ships in the seed. `cover` and `logo` are left
empty, and cards are designed to look deliberate without them: courses use a
pathway-coloured monogram tile with the course initials, tools use a
category-tinted glyph tile. Editors can upload real images later in the Media
Library. This avoids R2 setup steps, hotlinked third-party assets, and broken
images on first paint.

### 4. Content access with fallback

`src/lib/content.ts` wraps `getEmDashCollection` for `courses`, `ai_tools` and
`news_posts`:

- returns published entries, ordered sensibly (`featured` then `published_at`);
- if the query errors or returns zero entries, logs a warning and returns
  `src/data/starter-content.ts`, typed arrays mirroring the seed entries;
- always returns the same view-model shape, so cards never know the difference.

This means the homepage renders before setup, on an empty database, and during
a `wrangler dev` run with no D1 rows — and gives way to real content as soon as
an editor publishes.

The same fallback covers **detail lookups**: `getCourse(slug)` and
`getNewsPost(slug)` fall back to the starter arrays by slug, so the cards the
homepage shows always lead somewhere. A slug that exists in neither emits a
404 rewrite.

### 5. Layout and pages

- `src/layouts/BaseLayout.astro`: html lang/en-GB, fonts, global CSS, skip link,
  header, `<main>`, footer, default meta + Open Graph.
- `src/components/Header.astro`: wordmark, nav (Courses, AI Tool Directory,
  Scam Checker, News, For Educators), "Book a Class" filled pill,
  "Student Login" outlined pill linking to `/_emdash/admin/` (EmDash's own
  sign-in), mobile menu with a native `<details>`/checkbox pattern, no JS
  dependency.
- `src/components/Footer.astro`: nav columns, contact, the line
  "John Douglas MacKay trading as Open Mind Foundation", © year.
- `/` homepage: hero (headline, one supporting paragraph, two CTAs, a small
  "no jargon, no pressure" trust line), three pathway cards
  ("Everyday Basics & Online Safety", "Practical Skills for Work",
  "Teaching & Community Groups"), Featured Beginner Courses (3 cards),
  tool directory preview with category pills and search, "Spot the AI Scam"
  preview (one example, link to full checker), Latest News (3 cards).
- `/courses`, `/courses/[slug]`, `/tools`, `/news`, `/news/[slug]`,
  `/scam-checker`, `/for-educators`, `/book-a-class` (short intro + mailto
  enquiry), `/privacy`, `/accessibility`, `/404`.
- Course and news detail pages query by slug, render Portable Text via
  `emdash/ui`, and 404 via rewrite when missing. Fallback slugs resolve through
  the starter arrays as above.

### 6a. Legal, contact and handover

A UK public site with a sole-trader disclosure needs more than the trading
line, so v1 also ships:

- `/privacy`: what is collected (no analytics or tracking cookies in v1; the
  admin stores a session cookie for signed-in editors only), contact route,
  Google Fonts as the one third-party request, and how to ask for deletion.
- `/accessibility`: WCAG 2.2 AA target, what has been checked, how to report a
  barrier.
- `/contact` (linked from the footer and the booking page) using
  `hello@openmind.foundation` as the address in the disclosure and mailto.
- `docs/CONTENT-GUIDE.md`: ten-minute guide for the editor — adding a course,
  a tool and a news post, publishing, and uploading an image.

Both legal pages are plain Astro pages with editable copy in code; they do not
enter the CMS this round.

### 6. Interactive islands (React, already required by EmDash admin)

- `ToolDirectory.tsx`: props are the full tool list; renders category pills
  (All + distinct categories), a text search input, live result count, empty
  state. Server-rendered on first paint, hydrates with `client:load` on `/tools`
  and `client:visible` on the homepage.
- `ScamChecker.tsx`: four curated messages (parcel fee text, "Hi Mum" WhatsApp,
  fake HMRC email, AI voice-clone call). Each shows a short message card;
  visitor picks "Looks like a scam" or "Seems genuine"; the component reveals
  the verdict, the three warning signs, and one action to take, and keeps a
  score. No data leaves the browser; no CMS dependency in v1.

### 7. Cloudflare configuration

`wrangler.jsonc`:

```jsonc
{
  "$schema": "./node_modules/wrangler/config-schema.json",
  "name": "openmind-foundation",
  "main": "./src/worker.ts",
  "compatibility_date": "2026-12-11",
  "d1_databases": [{ "binding": "DB", "database_name": "openmind-foundation-db" }],
  "r2_buckets": [{ "binding": "MEDIA", "bucket_name": "openmind-foundation-media" }],
  "triggers": { "crons": ["* * * * *"] },
  "routes": [{ "pattern": "openmind.foundation", "custom_domain": true }]
}
```

`astro.config.mjs`: `output: "server"`, `@astrojs/cloudflare` adapter,
`react()`, `emdash({ database: d1({ binding: "DB", session: "auto", coalesce:
true }), storage: r2({ binding: "MEDIA" }) })`, `site: "https://openmind.foundation"`.
No `sandboxRunner`/`LOADER` in v1.

Scripts: `dev`, `build`, `preview` (wrangler dev), `deploy`
(`astro build && wrangler deploy`), `check`, `seed:validate`.

### 8. Verification

Scope of this build: verified locally and with `wrangler deploy --dry-run`.
Resource creation, DNS cutover and the production deploy are run by the site
owner, because they need their Cloudflare account and the domain's zone.

- `npm run build` completes.
- `npx wrangler deploy --dry-run` completes.
- Homepage SSR HTML contains all five sections with seed/fallback content.
- Tool filter and scam checker work in `astro dev`.
- axe-style spot checks: contrast of primary/secondary on their containers,
  focus visible, landmarks, one h1 per page.
- `npx emdash doctor` reports no scheduler failure.
- First-run walkthrough documented: `wrangler login` → `wrangler deploy` →
  open `/_emdash/admin/` → complete setup (this account becomes admin; there is
  no public editor sign-up) → choose sample content → publish test entry.

## Decisions left to the builder

- Exact card composition and copy length; visual rhythm within the sections.
- Whether the mobile menu uses `<details>` or a tiny script (either is fine).
- Icon set (inline SVG line icons; no icon font dependency).
- Which eight tools seed the directory, with accurate URLs and honest
  safety notes.
- Manifest/OG image generation; favicon set.
- Seed course titles and copy are realistic but generic: no invented prices,
  accreditation, dates or claims about partner organisations. They are there to
  demonstrate the structure and are meant to be replaced by the owner.

## Open questions

- **Deploy:** the doc assumes the build stops at local verification and
  `--dry-run`. If you want me to create the D1/R2 resources and deploy, I need
  you to run `wrangler login` first and confirm openmind.foundation is an
  active zone in that account.
- **Copy:** if you have real course names, an existing brochure, or an old
  WordPress site to migrate, send them and the seed content gets replaced
  rather than invented.
- **Contact:** `hello@openmind.foundation` is assumed for the footer, privacy
  page and booking mailto. Say if it should be a different address or a form.

Assumption recorded: "Student Login" points at EmDash's admin sign-in until a
separate learner account system exists.

## Corrections made during the build

Recorded so the document matches what shipped:

- **Tools are not routable.** `ai_tools` is `routable: false`; the directory
  links out to each tool's own site. The original `/tools/{slug}` pattern in
  this document was never implemented, and the page list never included a tool
  detail page.
- **Five scam scenarios, not four.** The exercise keeps four scams and one
  genuine bank email, and now includes an AI voice-clone phone call.
- **Starter content is derived from `seed/seed.json`** rather than copied, so
  the fallback and the seed cannot drift.
- **Fallback applies before setup only.** Once a collection has any published
  entry, a missing or unpublished slug is a real 404; starter content is not a
  permanent shadow copy.
- **Featured content works.** Lists order by `featured` then date, and the
  admin field is described accurately in the content guide.
- **Cover images are stored but not rendered yet.** Cards use the pathway
  monogram tile; the content guide says so.
- **The homepage pathway selector became a four-card feature grid.** The three
  audience pathways are still covered (everyday, work, community) and safety
  is added as a fourth route, with a visual preview in each card. The old
  three-card block was removed rather than duplicated.
- **A floating section bar sits above the feature grid.** It rests in the page
  flow and docks below the sticky header (not at 16px, which the header would
  cover), so anchored headings use a 160px scroll offset rather than 88–96px.
