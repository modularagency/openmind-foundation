# Material Design 3 tokens

> The canonical, non-negotiable repository-wide specification is
> [DESIGN_SYSTEM.md](../DESIGN_SYSTEM.md). Where this reference differs, the
> design system file wins.

`src/styles/tokens.css` is the single source of truth for colour, type,
spacing, shape, elevation, motion and state. It follows the Material 3 token
naming used by
[material-foundation/material-tokens](https://github.com/material-foundation/material-tokens)
(Apache-2.0), with the Open Mind Foundation palette and Plus Jakarta Sans.

That repository is an **archived DSP baseline** (read-only since October 2024).
Its `css/colors.css` and `css/theme/*.css` carry the stock Material palette
(the purple baseline) and an older role set without the surface-container
ladder. We did **not** import those files; doing so would repaint the site and
remove roles the site already uses. We took the token structure and the pieces
that were missing from ours.

## What is adopted

| Group | Tokens | Status |
| --- | --- | --- |
| Colour roles | primary, secondary, tertiary, error (+ containers and `on-*`), surface ladder, outline, scrim, shadow, inverse roles, surface tint | Defined |
| State layers | `--md-sys-state-*-state-layer-opacity` (hover 8%, focus 12%, pressed 12%, dragged 16%) | Defined; short aliases `--state-*` |
| Elevation | `--md-sys-elevation-level0…5` (0–12px tint overlay heights) | Defined |
| Motion | `--md-sys-motion-duration-50…1000`, standard/emphasized/linear easing | Defined and applied |
| Type | `--md-sys-typescale-*` for display, headline, title, body and label roles | Defined in Plus Jakarta Sans |
| Shape | none, xs, sm, md, lg, xl, full | Defined and applied |
| Space | 4px scale, `--space-1` … `--space-24` | Defined and applied |

## Deliberate differences

- **Palette.** The site uses a dark editorial palette: a `#131314` canvas,
  surface tiers at `#101011`, `#18181a`, `#1c1c1f`, `#222226` and `#2a2a2d`, white
  primary ink, light-grey body copy (`#c4c7c5`) and a muted `#8e918f`
  metadata and outline tone reserved for functional borders. There are no hue accents: primary
  is white, and hover, active and focus states come from tonal shifts or
  white-on-black inversion. Error keeps Material's red because it carries
  meaning. The baseline palette is not vendored.
- **Typeface.** All type roles point at Plus Jakarta Sans, not Roboto. The
  applied scale in components is `--text-*`, tuned for the variable axes;
  `--md-sys-typescale-*` is the canonical role set for new components.
- **Elevation naming.** `--md-sys-elevation-level*` is Material's overlay height
  in dp. `--md-sys-elevation-0…3` are this site's soft shadow recipes used by
  cards and floating surfaces. They are different scales on purpose.
- **Dark only.** The repository ships light and dark themes. This site is
  dark-only by design: `color-scheme: dark`, no second scheme, and no light
  fallbacks. A light theme would be a design decision, not a token import.
- **Borderless surfaces at rest.** Cards, sections, hero panels and callouts
  separate by surface tone and spacing rather than resting borders. Navigational
  cards reveal a subtle neutral outline on hover/focus (see the card interaction
  rule below). Hairlines remain only on text inputs and keyboard focus, where
  they carry accessibility meaning.
- **Utilities not copied.** The repository defines helper classes
  (`.primary`, `.label-large`, `.elevation-2`). This project styles components
  with scoped CSS and the primitives in `global.css` instead.

## Using the tokens

- Colour: `var(--md-sys-color-primary-container)`
- Type: `font-size: var(--md-sys-typescale-title-large-size)`
- Motion: `transition: background-color var(--md-sys-motion-duration-150)
  var(--md-sys-motion-easing-standard)`
- Space: `padding: var(--space-6)`

Prefer tokens over literals. If a value you need is missing, add it to
`tokens.css` with its Material role name rather than hard-coding it in a
component.


## Editorial layout tokens

The page geometry lives in the same file so pages do not invent their own
spacing:

| Token | Value | Use |
| --- | --- | --- |
| `--u` | `8px` | coupled rhythm base unit |
| `--om-gutter-mobile` / `--gutter-mobile` | `calc(var(--u) * 3)` = 24px | page and header inset below 768px |
| `--om-gutter-tablet` / `--gutter-tablet` | `calc(var(--u) * 6)` = 48px | page and header inset from 768px |
| `--om-gutter-desktop` / `--gutter-desktop` | `calc(var(--u) * 10)` = 80px | page, header and mega-menu inset from 1280px |
| `--om-content-max` / `--content-max` | `calc(var(--u) * 180)` = 1440px | widest editorial container |
| `--om-reference-heading-size` | `calc(var(--u) * 4)` = 32px | homepage reference heading size |
| `--om-heading-max` | `var(--om-reference-heading-size)` = 32px | sitewide H1/H2/display ceiling |
| `--om-heading-step-2` / `3` | 25.6px / 20.48px | secondary heading steps at 1.25x |
| `--om-card-radius` / `--radius-card` | 18px | cards and panels (16–20px range) |
| `--om-card-border-hover` | rgb(255 255 255 / 0.24) | unified card hover/focus outline |
| `--om-chat-clearance-bottom` | calc(52px + var(--space-8)) | bottom clearance for Ask Andromeda |
| `--om-chat-clearance-right` | 144px | right clearance for dense editorial grids |
| `--rail-offset` | 0px | optional indent for the editorial text rail |
| `--rail-text-max` | `var(--measure)` | heading and intro measure |
| `--rail-gap` | 56px | gap between rail text and adjacent content |
| `--om-section-gap-sm` / `md` / `lg` | `calc(var(--u) * 9 / 14 / 18)` = 72 / 112 / 144px | band vertical rhythm |
| `--om-card-padding-compact` / `--card-pad-md` | `calc(var(--u) * 3)` = 24px | compact and masonry card padding |
| `--om-card-padding-featured` / `--card-pad-lg` | `calc(var(--u) * 5)` = 40px | featured split card padding |
| `--om-grid-gap` / `--grid-gap` | `calc(var(--u) * 4)` = 32px | dense-grid card gutters (greater than compact padding) |
| `--om-parallax-range-sm` / `lg` | `calc(var(--u) * 2 / 3)` = 16 / 24px | parallax travel caps |
| `--om-measure-min` / `max` | 60ch / 65ch | editorial body measure clamp |
| `--radius-pill` | 9999px | buttons, chips, actions |

Utility classes in `global.css` expose the same geometry: `.container`,
`.rail`, `.edge-bleed` and `.card-rail`.

## Card interaction rule

Every navigational card follows the same pattern so the whole card is a link,
without nesting interactive elements or losing native browser behaviour.

- Use `.om-card-interactive` on the card container (`<article>`, `<li>` or
  `<a>`) and `.om-card-link` on the single primary article anchor (usually the
  title or the card's only link). `.om-card-interactive` makes the container
  relative, gives it a neutral hairline border, `cursor: pointer` and a
  `200ms ease-out` border transition. `.card-interactive` and `.card-link`
  remain compatibility aliases for existing markup.
- `.om-card-link::after` stretches an invisible overlay over the whole card, so
  the image, title, summary and empty padding all navigate to the same
  destination. Because it is a real anchor, Cmd-click and middle-click keep
  working normally.
- Do not wrap buttons, secondary links or multiple interactive elements inside
  the primary `<a>`. If a card needs a secondary action or external link, keep
  it as a sibling control and give it `.om-card-secondary` (or any button/link
  inside `.om-card-interactive` is automatically lifted). Secondary controls
  sit at `position: relative; z-index: 2`, above the stretched overlay.
- If the whole card is already a single anchor (for example a recovery card),
  put `.om-card-interactive` on that anchor and do not add an inner
  `.om-card-link`.
- Hover and keyboard focus use the same feedback everywhere: the border moves
  to `--om-card-border-hover` (`rgba(255, 255, 255, 0.24)`); keyboard
  `:focus-visible` adds a `2px` primary outline with `3px` offset. No layout
  shifts, image zoom or glow shadows. `prefers-reduced-motion` disables the
  border transition.
- Static informational panels, disclosure panels, filters and form controls
  are not navigational cards and do not use this utility.

Example:

```html
<article class="card om-card-interactive">
  <img src="…" alt="" />
  <h3><a class="om-card-link" href="/guide">Guide title</a></h3>
  <p>Summary…</p>
  <a class="btn btn--tonal om-card-secondary" href="https://example.org" target="_blank">
    Visit site
  </a>
</article>
```
