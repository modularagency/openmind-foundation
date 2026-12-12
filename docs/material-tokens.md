# Material Design 3 tokens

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

- **Palette.** The site uses a dark editorial palette: a `#121214` canvas,
  surface tiers at `#151517`, `#19191b`, `#1f1f22`, `#27272a` and `#303034`, white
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
- **Borderless surfaces.** Cards, sections, hero panels and callouts separate
  by surface tone and spacing rather than borders. Hairlines remain only on
  text inputs and keyboard focus, where they carry accessibility meaning.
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
| `--gutter-mobile` | 20px | page and header inset below 768px |
| `--gutter-tablet` | 40px | page and header inset from 768px |
| `--gutter-desktop` | 80px | page, header and mega-menu inset from 1024px |
| `--content-max` | 1320px | widest content rail |
| `--rail-offset` | 0px | optional indent for the editorial text rail |
| `--rail-text-max` | 62ch | heading and intro measure |
| `--rail-gap` | 48px | gap between rail text and adjacent content |
| `--section-gap-sm` | 64px | band padding on mobile |
| `--section-gap-md` | 96px | band padding from 768px |
| `--section-gap-lg` | 128px | band padding from 1024px |
| `--card-pad-md` | 28px | standard card padding |
| `--card-pad-lg` | 40px | lead and feature card padding |
| `--grid-gap` | 28px | card and track gaps |
| `--radius-card` | 24px | cards and panels |
| `--radius-pill` | 9999px | buttons, chips, actions |

Utility classes in `global.css` expose the same geometry: `.container`,
`.rail`, `.edge-bleed` and `.card-rail`.
