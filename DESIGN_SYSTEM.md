# OpenMind Foundation design system

This is the permanent, repository-wide specification for openmind.foundation.
It is canonical: read it before creating or editing any page, component,
stylesheet, copy block or metadata field. Where an older note or lookbook
(`DESIGN.md`, `docs/material-tokens.md`, comments in a component) conflicts
with this file, this file wins.

Tokens live in `src/styles/tokens.css`; shared primitives and utilities live in
`src/styles/global.css`. Do not invent parallel tokens, one-off scales, card
overlays or motion recipes in a page or component.

## A. Editorial voice and titling

- Page H1s and browser titles are literal, honest page names that state what
  the page is: "AI Glossary", "Scam Checker", "Courses", "OpenMind™ News",
  "About OpenMind Foundation". Never use clever one-liners, punny hooks,
  questions or marketing clichés in an H1.
- Keep zero bold formatting across editorial copy, UI labels, cards, metadata
  and interface strings unless a future requirement explicitly asks for it.
  Headings, buttons, cards and labels use the 500 medium cut; body copy uses
  400. `<strong>` keeps its semantics but renders at 500.
- Avoid eyebrow text labels above H1s, section titles or article cards. A
  single quiet date/topic metadata line is allowed where it adds real clarity.
- Keep body copy comfortable to scan: a 60ch–65ch maximum measure (`--measure`
  / `--measure-wide`), plain English, short paragraphs and UK spelling.
- Sync each page's `<title>`, meta description and OpenGraph title with the
  literal heading through `src/layouts/Base.astro`. Use `src/lib/seo.ts` helpers
  instead of ad-hoc title truncation.

## B. Typography scale and hierarchy

- `--om-heading-max` is the sitewide ceiling. It is anchored to the computed
  32px font-size of the homepage reference heading "What's happening, without
  the waffle" (`.section-heading h2`, which consumes `--text-h2`). Any
  responsive clamp on an H1, H2 or display heading must end with
  `min(clamp(...), var(--om-heading-max))`.
- No H1 or display heading anywhere on the site may exceed `--om-heading-max`
  (currently `32px`).
- Secondary section headings ("Our latest guides and updates") and editorial
  card titles ("Prompt", event/article titles) must step down clearly beneath
  the H1. Use `--text-h2` / `--text-h3` / `--text-h4` and proportional
  line-height: 1.15–1.25 for compact multi-line titles (`--leading-display`
  1.18, `--leading-heading` 1.22) and 1.25–1.35 for editorial card titles
  (`--leading-card-title` 1.35). No two adjacent headings compete visually.
- Plus Jakarta Sans is the only typeface family. Sizes, line-heights and
  tracking come from tokens, not page-local literals.

## C. Spatial rhythm, containers and margins

- The wide editorial container is `max-width: 1440px` (`--om-content-max`) with
  outer horizontal gutters of `24px` mobile (`--om-gutter-mobile`), `48px`
  tablet from 768px (`--om-gutter-tablet`) and `80px` desktop from 1280px
  (`--om-gutter-desktop`). Editorial pages including `/news` and `/glossary`
  use this shell. `.container` applies the same measurements.
- Give generous vertical breathing room between hero blocks, section headers
  (48px–64px top margin, 24px–32px bottom margin) and card grids. Use the
  `--space-*` 4px scale and `--section-gap-*` tokens rather than ad-hoc rems.
- Inner card padding stays generous: `24px–28px` in compact and masonry cards
  (`--card-pad-md` is 28px), `36px–48px` in featured split cards
  (`--card-pad-lg` is 40px). Reserve clear padding from decorative watermark
  numerals.
- Reserve bottom and right clearance on scrollable pages so the floating Ask
  Andromeda control never overlaps the last row of content or cards. Shared
  tokens: `--om-chat-clearance-bottom` and `--om-chat-clearance-right`; the
  footer and editorial shells consume the bottom clearance.

## D. Card architecture and unified interaction rule

- Every navigational card uses the unified stretched-link pattern: a single
  primary `<a class="om-card-link">` with `::after` covering the full
  `position: relative` card container, so clicking the photo, title, summary or
  empty padding navigates to the destination.
- Put `.om-card-interactive` on the card container, `.om-card-link` on the
  single primary link, and `.om-card-secondary` on any sibling secondary
  button or external link. The legacy `.card-interactive`, `.card-link` and
  `.card-secondary` names remain aliases for existing markup; new work uses
  the `.om-*` names. A card that is entirely one anchor uses
  `.om-card-interactive` on that anchor without an inner `.om-card-link`.
- Preserve native browser link behaviour (middle-click and Cmd-click). Keep
  secondary controls elevated above the overlay with
  `position: relative; z-index: 2`.
- Use one subtle hover and `:focus-visible` state: transition `border-color` to
  `--om-card-border-hover` (`rgb(255 255 255 / 0.24)`) over ~200ms ease-out
  with `cursor: pointer`. No aggressive zooms, layout shifts or glowing
  shadows. Keyboard focus adds a 2px primary outline at 3px offset.
- Preserve rounded rectangular geometry: `border-radius: 16px–20px`
  (`--om-card-radius` is `18px` for cards and panels) and dark smoked-glass
  surfaces.
- Never overlay text directly on top of editorial lead photography unless
  specifically requested. Prefer clean image-above-text stacks.

## E. Layout stability and anti-jump rules

- Two-column sections with dynamic height changes on the right (such as "Your
  First Hour with AI" lessons 01–05) use top alignment (`align-items: start`;
  `align-self: start`) and sticky positioning on desktop for the left rail so
  the left heading, blurb and CTA never jump vertically.
- Give dynamic lesson/detail cards a consistent desktop minimum height sized to
  the tallest state (for example the 216px syllabus panel) and reserve clear
  padding away from any decorative watermark numerals.

## F. Scroll choreography and edge masks

- Card and section reveals use `IntersectionObserver` with a threshold of about
  `0.12`, once-only reveal, and `unobserve` after firing. Animate only
  `opacity` (0 → 1) and `transform: translateY(14px)` → `translateY(0)` over
  450ms–550ms ease-out.
- Subtle parallax (such as "Open the door to AI learning") is strictly
  GPU-composited (`transform: translate3d(...)` only), bounded to 16px–24px
  travel (the door cutout uses 20px total), with static overscan protection
  (scale/inset guard) so edges never tear.
- Horizontal scrolling card tracks reuse the site's
  `mask-image` / `-webkit-mask-image` fade technique:
  `linear-gradient(to right, transparent 0%, black 48px–80px, black 100%)`.
  Keep the first card crisp at rest; ease the left fade in cleanly once
  `scrollLeft > 0` using the shared `data-rail-start` / `data-rail-end` states.
- Wrap all motion and parallax in `@media (prefers-reduced-motion: reduce)` so
  static visibility is preserved immediately and no transition or transform is
  required to see content.

## G. Media and multi-column grid patterns

- News hub pattern (`/news`): the `OpenMind™ News` H1 plus approved blurb,
  followed by a two-column lead band (image above a restrained title, 32px–40px
  gap), then a four-column masonry grid on desktop stepping down to three, two
  and one columns with natural image aspect ratios and no harsh uniform
  cropping.
- Featured card routing defaults to The Edinburgh Design Studio or OpenMind
  Foundation where applicable across multi-site patterns.

## Canonical tokens

Defined in `src/styles/tokens.css`:

| Token | Value | Purpose |
| --- | --- | --- |
| `--om-heading-max` | `32px` | Sitewide H1/H2/display ceiling; matches the reference homepage heading |
| `--om-gutter-mobile` | `24px` | Editorial shell mobile gutter |
| `--om-gutter-tablet` | `48px` | Editorial shell tablet gutter from 768px |
| `--om-gutter-desktop` | `80px` | Editorial shell desktop gutter from 1280px |
| `--om-content-max` | `1440px` | Wide editorial container maximum |
| `--om-card-radius` | `18px` | Card and panel corner radius (16px–20px range) |
| `--om-card-border-hover` | `rgb(255 255 255 / 0.24)` | Unified subtle hover/focus outline |
| `--om-chat-clearance-bottom` | `calc(52px + var(--space-8))` | Bottom clearance for Ask Andromeda |
| `--om-chat-clearance-right` | `144px` | Right clearance for dense editorial grids |

The legacy aliases `--gutter-*`, `--content-max`, `--radius-card`,
`--card-pad-*`, `--grid-gap`, `--measure*`, `--leading-*` and `--text-*` all
resolve from these canonical values.

## Canonical utilities

Defined in `src/styles/global.css`:

- `.om-card-interactive` — relative card container with neutral hairline,
  `cursor: pointer`, 200ms border-colour transition, focus ring and card
  radius.
- `.om-card-link` — primary card anchor; its `::after` covers the full card
  overlay at `z-index: 1` while keeping native link behaviour.
- `.om-card-secondary` — sibling secondary action lifted to
  `position: relative; z-index: 2`.
- `.container`, `.section`, `.rail`, `.edge-bleed`, `.card-rail` — shared
  editorial geometry.

Example:

```html
<article class="card om-card-interactive">
  <img src="…" alt="" />
  <h3><a class="om-card-link" href="/guide">Guide title</a></h3>
  <p>Summary…</p>
  <a class="btn btn--tonal om-card-secondary" href="https://example.org">
    Visit site
  </a>
</article>
```

## Enforcement checklist

Before considering any UI change complete:

1. Read this file and use existing tokens and utilities first.
2. Check the affected route at desktop, tablet and mobile widths for heading
   ceiling, gutters, card padding, overflow and Ask Andromeda clearance.
3. Confirm zero computed font weights above 500 on headings, copy, labels and
   cards.
4. Confirm every navigational card has one stretched primary link and no
   secondary control trapped under the overlay.
5. Confirm reduced-motion behaviour leaves content immediately visible.
6. Run `npm run check`, `npm test` and `npm run build`. `tests/design-system.test.ts`
   guards the token names, card utilities and this file's link from
   `AGENTS.md`.
