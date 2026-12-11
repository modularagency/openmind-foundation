# Material Design 3 tokens

`src/styles/tokens.css` is the single source of truth for colour, type,
spacing, shape, elevation, motion and state. It follows the Material 3 token
naming used by
[material-foundation/material-tokens](https://github.com/material-foundation/material-tokens)
(Apache-2.0), with the Open Mind Foundation palette and Google Sans Flex.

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
| Type | `--md-sys-typescale-*` for display, headline, title, body and label roles | Defined in Google Sans Flex |
| Shape | none, xs, sm, md, lg, xl, full | Defined and applied |
| Space | 4px scale, `--space-1` … `--space-24` | Defined and applied |

## Deliberate differences

- **Palette.** The site uses a dark editorial palette: a `#000000` canvas,
  surface tiers at `#0a0a0a`, `#101010`, `#161616` and `#1c1c1c`, white
  primary ink, light-grey body copy (`#c8c8c3`) and a neutral `#8c8c87`
  outline reserved for functional borders. There are no hue accents: primary
  is white, and hover, active and focus states come from tonal shifts or
  white-on-black inversion. Error keeps Material's red because it carries
  meaning. The baseline palette is not vendored.
- **Typeface.** All type roles point at Google Sans Flex, not Roboto. The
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
