# Open Mind Foundation design system

> **Canonical specification:** [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) is the
> repository-wide source of truth for editorial voice, typography, spatial
> rhythm, cards, motion and grid patterns. Where this older lookbook conflicts
> with it, `DESIGN_SYSTEM.md` wins.

The editorial look is token-driven. Change `src/styles/tokens.css`, not a page.
`src/styles/global.css` holds the primitives that consume those tokens.

## Canvas and surfaces

The canvas is black and surfaces lift through neutral tone only. There are no
hue accents in the interface; primary is white ink.

| Token | Value |
| --- | --- |
| background / surface | #131314 |
| surface-container-lowest | #101011 |
| surface-container-low | #18181a |
| surface-container | #1c1c1f |
| surface-container-high | #222226 |
| surface-container-highest | #2a2a2d |
| on-surface | #ffffff |
| on-surface-variant | #c4c7c5 |
| outline | #8e918f |
| outline-variant | #2a2a2c |

Cards and bands separate by tone and whitespace. Navigational cards follow the
canonical stretched-link and subtle neutral hover/focus outline rule in
`DESIGN_SYSTEM.md`; static surface borders remain restrained.

## Layout

| Token | Value |
| --- | --- |
| --om-gutter-mobile / tablet / desktop | 24 / 48 / 80px |
| --om-content-max | 1440px |
| --rail-text-max | 62ch |
| --section-gap-sm / md / lg | 72 / 112 / 144px |
| --card-pad-md / lg | 24 / 40px |
| --grid-gap / --grid-gap-loose | 32 / 48px |
| --rail-gap | 56px |
| --om-card-radius / --radius-card | 18px |
| --radius-pill | 9999px |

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
| Display / H1 / H2 ceiling | --om-heading-max | 32px |
| H3 | --text-h3 | 25.6px (32 / 1.25) |
| H4 | --text-h4 | 20.48px (25.6 / 1.25) |
| Body | --text-body | 17px |
| Lead | --text-lead | 19px |
| UI | --text-ui | 15px |

Weights stop at 500: display, headings, cards, controls and emphasis all use
the medium cut, and body copy stays at 400. There are no 600–900 weights and no
bold formatting anywhere; `<strong>` keeps its semantics but renders at 500 in
white. Eyebrow labels are not part of the system: a section opens with its
heading, never a small uppercase label above it.

## Cards and actions

Cards use `--card-pad-md` (or `--card-pad-lg` for lead and feature cards),
`--radius-card` corners and no resting shadow. Navigational cards use the
canonical `.om-card-interactive` / `.om-card-link` stretched-link rule and
subtle neutral hover/focus outline in `DESIGN_SYSTEM.md`; static cards separate
by tone. Actions sit at the bottom of the card as borderless pills on
`surface-container-highest`, with white labels and nothing beneath them.

Tool cards lead with a 48px icon badge at 14px radius and 8px inner padding on
#222226. The favicon loads lazily from the tool's hostname at 128px; a monogram
underneath shows while it loads and becomes the permanent fallback when the
image errors or resolves smaller than 17px. Cards pad at 28px on desktop and
24px on mobile, keep a pricing pill beside the badge, and end in one action
pill with nothing beneath it.

Course cards carry a picture above the title: a 4:3 frame at `--radius-card`,
`object-fit: cover`, descriptive alt text, inside the card's own padding. The
card then holds only title, summary and one pill. No meta rows, links or text
sit under that pill. Pictures come from `src/data/course-images.ts`, which maps
slugs and falls back to the course pathway so CMS courses never render empty.

## Rules

- No green or blue accents, gradients or fallbacks.
- No decorative borders, card shadows or coloured focus tints; only the
  canonical navigational card hairline and focus outline in `DESIGN_SYSTEM.md`.
- Spacing, padding, gaps, radii and sizes are multiples of 4px.
- Read content through the shared components; do not re-tune sections per page.
- `DESIGN_SYSTEM.md` is canonical wherever this lookbook differs.

## Glass menus

Dropdown glass is a rich frosted dark surface: `--glass-surface`
rgb(24 24 27 / 0.9) with `--glass-blur` 24px and `--glass-saturate` 140%, a 1px
`--glass-border` hairline (rgb(255 255 255 / 0.12)) on all sides and an inset
top highlight. The fill is painted on a pseudo-element above the blurred
backdrop so Chromium cannot composite page text over the panel. The mobile drawer uses
`--glass-surface-mobile` at the same opacity and blur. White titles and #c4c7c5
descriptions stay above 12:1 on the panel, and hover uses #222226.

The desktop bar carries Learning, Tools & Safety, Pathways, Community (full
label from 1360px) and Foundation. Below 1280px the same menus live in the
tablet drawer. Mega panels pad at 32px, keep a 24px gap under the title row, and use compact
link rows with 8px vertical and 12px horizontal hover padding. An odd final
link cell is either filled by a calm note (Learning) or spans both columns, and
the tablet drawer lets its third group span both columns so no grid slot is
left empty.

The header fill and its own blur sit on `.site-header::before`, never on the
header element itself: an ancestor with `backdrop-filter` caps the backdrop
root, which would stop the mega panel from sampling and blurring the page
behind it.

## Accents

The interface carries no green, blue or purple accents, tints or fallbacks.
Two warm marks remain for small, meaningful moments:

| Token | Value | Use |
| --- | --- | --- |
| --accent-amber | #f6c177 | work course marks, work news topics |
| --accent-coral | #fb8a8a | safety marks and verdicts |

Each has a `-soft` rgba variant for tinted fills. Tool card categories that once
carried a cool hue now use `surface-container-highest` with white ink. Accents
never carry the main body text, only labels, marks and small highlights.

## Hero

`.hero__shell` sits 40px below the header, uses `--radius-hero` (32px), 48px
internal padding and two low-opacity radial glows (violet top-left, amber
bottom-right). The copy column is kicker, display headline, one summary and two
actions; the preview card is the only other element.

The cut-out figure sits at `top: calc(50% + 1.2%)` inside the purple frame, so
the head clears the top edge a touch more without lifting the trainers out of
the bottom. Focal position is documented as `center 42%`; the offset does the
work while the image stays `object-fit: contain`, and a neutral
`surface-container-high` backdrop fills the frame edge to edge.

## Motion

`src/scripts/motion.ts` initialises GSAP with ScrollTrigger once per page:

- hero copy and preview rise and fade in on load;
- the preview card drifts 20px on scroll;
- section headings, cards, feature panels, forum posts and lesson blocks fade
  up in batches at 90% viewport, once each.

`prefers-reduced-motion: reduce` skips initialisation entirely, leaving static
content. Triggers are killed on `pagehide`.

## Discovery cues

The tools and courses indexes borrow a light experimental-showcase rhythm from
Google Labs without giving up the dark canvas:

- Hero sits on its tonal surface with a neutral backdrop; there is no dot
  texture.
- Tool cards read through tone only: the glyph badge uses one surface tier,
  with no borders, status dots or hue tints.
- Hover is colour-only everywhere: surfaces lift one tonal step, labels change
  ink, and nothing scales, skews, rotates, lifts or casts a new shadow.
- Index headlines use the normal display scale and measure, with no accented
  phrase and no colour fallback.

All hover and reveal transitions are suppressed under
`prefers-reduced-motion: reduce`.

## Editorial choreography

Pages compose from seven reusable archetypes in `src/components/editorial/`.
No page places the same archetype or density back to back.

| Archetype | Component | Use |
| --- | --- | --- |
| A, asymmetric split | `EditorialSplit` | copy on one side, a full-bleed media frame on the other |
| B, statement band | `StatementBand` | oversized statement with an offset supporting paragraph |
| C, editorial track | `EditorialTrack` | horizontal scroll rail with circular chevron controls; the `bleed` variant runs to the right viewport edge while the first card keeps the gutter |
| D, staggered showcase | `StaggeredShowcase` | offset copy and an interactive panel |
| E, index feed | `IndexFeed` | unboxed rows with date, topic, title, summary and arrow |
| F, scrub story | `ScrubStory` | media and copy with a slow scroll-linked image drift |
| G, discovery band | `DiscoveryBand` | closing callout with next-step pills |
| H, course band | `CourseBand` | band heading, short description, rail controls and a picture-led course track |
| I, disclosure list | `FaqList` | two-column heading plus a stack of native `details` questions |
| J, offset syllabus preview | `CoursePreview` | copy on the left and a tabbed lesson preview card dropped 64px on the right |
| K, right-edge hero | paid course page | copy in the container and a full-bleed image clipped to the right viewport edge with a 32px inner radius |
| L, learner workspace | learn page | sticky syllabus on the left, lesson body and progress controls on the right |
| M, date-led session list | workshops page | a featured session with a right-edge image, then compact dated rows for the rest |
| N, session booking | workshop detail | right-edge hero, a hairline facts strip, an offset booking panel beside the description |
| O, directory with filter rail | contact page | sticky search and region rail beside an educator card grid, a right-edge hub feature and a split enquiry form |

Page sequences:

- Home: A hero, D spotlight, B statement, D pathways, C course track,
  D tools, A scam split, C news rail, F scrub story, J first-hour syllabus,
  G discovery.
- Journal: B hero statement, E index feed, G discovery.
- About: A hero, media story, B band, media story, B band, C carousel,
  B quote, D video, G discovery.
- Courses: typographic hero with one pill and a jump bar, H AI basics,
  A scam spotlight, H everyday skills, takeaway statement cards,
  H teaching and communities, I questions, G discovery.
- Tools: B introduction, D directory, G discovery.
- Scam checker: A split, G discovery.
- Forum: B header, category grid, E thread feed, guidelines, G discovery.
- Paid course: K right-edge hero, asymmetric outcome rows on the open canvas,
  offset syllabus with a sticky facts column, wide enrol band, G discovery.
- Learner: split heading with a progress summary panel, then enrolled course
  rows; the player is an L workspace with the syllabus rail, lesson body, one
  filled progress pill and outline previous/next. No entrance animation over
  lesson text.
- Checkout and workshop confirmations use a reversed split: editorial copy on
  the left, receipt, price or booking status panel on the right.
- Pathways: split hero, a centered four-route jump bar, then four repeating
  pathway bands (split header, wide showcase and caption with one pill, three
  course cards) and a closing band.
- For educators: centered hero with a wide showcase, two pillar groups of
  split header, showcase and caption plus three cards, two alternating split
  rows, a centered principle quote, a split closing section and a resource row.
- Community & Impact: split hero with a rounded visual, a centered four-pillar
  jump bar, then four repeating pillars (split header, wide showcase and caption
  with one pill, three supporting cards) and a closing band.
- Scam checker: centered hero, four kind-of-scam cards with sample pills, a
  wide text-checker panel, a four-column red-flag row, a right-bleed example
  track and a centered closing quote with one pill.
- Glossary: display hero, a wide featured-term card with one pill, a category
  and A-Z filter track, a split model-versus-chatbot diagram, then a searchable
  three-column card grid with a no-results state.
- Knowledge base: centered hero with one pill, three alternating media splits,
  a three-column guide grid, a closing split with a note and pill, and a wide
  rounded banner.
- Course detail: split hero header (title left, summary right), a right-bleed
  visual showcase track with a start block beneath the primary frame, then a
  full-bleed lesson card track and an editorial stream with a sticky
  "On this page" rail, a tonal outcomes panel and an open start band.
- Workshops: statement hero, M featured session, dated rows for later dates,
  G discovery. Detail: N hero, facts strip, description with an aside card,
  booking panel, with fixed, pay-what-you-can and free variants.
- Attendance and reporting are dense tables on the same dark surfaces, no
  pills except per-row check-in toggles.
- Contact: editorial hero with a jump strip, O directory with live search and
  region pills, right-edge featured hub, two-up location cards, split enquiry
  form and a community/press panel.

Motion stays sparse: one entrance per editorial rail, one scrub drift per
story, and section-level reveals only. Cards are no longer animated
individually. Everything is skipped under `prefers-reduced-motion: reduce`.

## Button tiers

All standalone actions use the shared pill classes in `global.css`:

- `.btn--filled` / `.btn--primary`: white fill, black type, subtle scale on hover.
- `.btn--tonal` / `.btn--outlined` / `.btn--secondary`: #222226 charcoal,
  white type, 1px rgba(255,255,255,0.14) border, brighter hover.
- `.btn--text` / `.btn--ghost`: transparent at rest, white type, charcoal
  fill and a 1px outline on hover, with a 4px trailing-arrow nudge.

Pills are 44px high, 20–24px inline padded, radius 9999px, and keep the white
focus-visible ring. Inline links inside prose stay underlined and are not
turned into buttons.
