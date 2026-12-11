# Open Mind Foundation design system

The editorial look is token-driven. Change `src/styles/tokens.css`, not a page.
`src/styles/global.css` holds the primitives that consume those tokens.

## Canvas and surfaces

The canvas is black and surfaces lift through neutral tone only. There are no
hue accents in the interface; primary is white ink.

| Token | Value |
| --- | --- |
| background / surface | #000000 |
| surface-container-lowest | #000000 |
| surface-container-low | #0b0b0c |
| surface-container | #131314 |
| surface-container-high | #1b1b1d |
| surface-container-highest | #242426 |
| on-surface | #ffffff |
| on-surface-variant | #c4c7c5 |
| outline | #8e918f |
| outline-variant | #2a2a2c |

Cards and bands separate by tone and whitespace only. Borders are reserved for
text inputs and keyboard focus rings.

## Layout

| Token | Value |
| --- | --- |
| --gutter-mobile | 20px |
| --gutter-tablet | 40px |
| --gutter-desktop | 80px |
| --content-max | 1320px |
| --rail-text-max | 62ch |
| --section-gap-sm / md / lg | 64 / 96 / 128px |
| --card-pad-md / lg | 28 / 40px |
| --grid-gap | 28px |
| --radius-card / --radius-pill | 24px / 9999px |

`.container` applies the gutters and content max. `.rail` limits headings and
intro copy to the text measure. `.edge-bleed` lets a row span the viewport
inside the gutters, and `.card-rail` is a snapping horizontal track for
editorial card rows. `.section` uses the three section gaps at mobile, tablet
and desktop breakpoints.

## Type

Plus Jakarta Sans is loaded from Google Fonts with system geometric sans as
fallback. Display and section headings use tight tracking and medium weights;
body copy uses a 1.7 line-height and a 62–65ch measure.

| Role | Token | Size |
| --- | --- | --- |
| Display | --text-display-lg | 56px |
| H1 | --text-h1 | 44px |
| H2 | --text-h2 | 36px |
| H3 | --text-h3 | 24px |
| Body | --text-body | 17px |
| Lead | --text-lead | 19px |
| UI | --text-ui | 15px |

Weights: 600 for display and H1, 500 for section titles, cards and controls,
400 for body. Eyebrows stay uppercase at 13px with 0.09em tracking.

## Cards and actions

Cards use `--card-pad-md` (or `--card-pad-lg` for lead and feature cards),
`--radius-card` corners, no border and no shadow. They lift one surface tier on
hover and one tier again inside tinted bands. Actions sit at the bottom of the
card as borderless pills on `surface-container-highest`, with white labels.

## Rules

- No green or blue accents, gradients or fallbacks.
- No decorative borders, shadows on cards, or coloured focus tints.
- Spacing, padding, gaps, radii and sizes are multiples of 4px.
- Read content through the shared components; do not re-tune sections per page.
