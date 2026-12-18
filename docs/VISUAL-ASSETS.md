# Editorial visual assets

## News article heroes — distinctness rule

Every news article's `featured_image` must be a unique file generated from a
topic-specific scene brief, not a reused kitchen-table template. Vettriano seeds are
derived per `<date><project><slug>-<slot>`; never reuse an older-woman/older-man
wardrobe, prop, room or copy-space arrangement from an adjacent article just because it
matches the lookbook palette. Keep the calm OpenMind palette, but rotate subject,
framing, props and lighting direction so each hero is recognisable on its own.

Before publishing, run:

```bash
npm run qa:images
```

This checks that every published article image exists, that no two articles share a
`src` or byte-identical hash, and that recent Vettriano hero prompts do not repeat the
same subject/wardrobe/prop/composition template. Record `seedAxes` on each Vettriano
hero entry in `vettriano-log.json` so future collision audits have the data.

A cohesive library of punchy, text-free visuals for the course, workshop and
community pages. Everything lives in `public/images/editorial/` and is exposed
through `src/data/editorial-visuals.ts`.

## Art direction

- Backdrops: saturated tangerine, coral, marigold, magenta, berry and warm
  crimson, always against the charcoal canvas.
- People: expressive, warm, mid-conversation or mid-thought, never stiff stock
  poses. Clothing echoes the backdrop or contrasts in cream and magenta.
- Illustrations: tactile 3D forms with soft studio shadows, glossy surfaces and
  clean conceptual flow. No text, letters, logos, watermarks or interface
  chrome is baked into any image.
- Science and systems: layered signal waves, connected nodes, arches, stairs and
  translucent panels.
- Palette: tangerine #F26A1B, coral #FF5A4E, marigold #F2B300, magenta #D81E6E,
  berry #8E1B4F, crimson #B3262E, cream #FFF1DC.

## Generation notes

- Generated with Draw Things, Qwen Image 2.1 Turbo, 8 steps, CFG 1.
- Sizes: 1024 by 768 for cards, 1344 by 768 for wide scenes, 1536 by 640 for the
  knowledge base banner. All multiples of 64.
- Negative prompt: `text, letters, words, logo, watermark, caption, UI,
  screenshot, clutter, dull colours, green, blue`.
- PNGs converted to AVIF with `sips -s format avif`; the library is about 3 MB
  for thirteen assets.

## Assets and prompts

Each prompt ends with the negative exclusion, omitted here for length.

| Asset | Size | Prompt |
| --- | --- | --- |
| course-hero.avif | 1024x768 | Expressive editorial portrait of a smiling woman in her thirties leaning on a desk with an open laptop, bright tangerine seamless backdrop, bold magenta and cream clothing, soft studio lighting, high-contrast vibrant colours, modern Google editorial style, clean minimal composition with generous negative space. |
| course-prompt.avif | 1024x768 | Expressive editorial portrait of a young man holding a smartphone and mid-conversation, bright magenta seamless backdrop, vivid coral and cream clothing, confident friendly expression, bold saturated colours, modern Google editorial photography. |
| course-check.avif | 1024x768 | Expressive editorial portrait of an older woman inspecting a smartphone with a curious, sceptical expression, sunny marigold seamless backdrop, warm crimson cardigan, bold saturated colours. |
| course-community.avif | 1344x768 | Wide editorial scene of a small friendly workshop, four adults around a table with a facilitator, warm crimson and coral seamless backdrop, candid energetic expressions, generous negative space. |
| workshops-session.avif | 1344x768 | Wide editorial scene of a lively community workshop in a library, six adults of mixed ages laughing and talking around a table, tangerine seamless backdrop, bold magenta and cream accents, high energy. |
| knowledge-words.avif | 1024x768 | Bold editorial 3D illustration of a person's silhouette surrounded by floating glossy speech shapes and layered cards, electric coral backdrop, magenta and cream forms, clean conceptual flow, tactile geometry. |
| knowledge-partners.avif | 1344x768 | Wide editorial scene of three community partners around a library table, a librarian and two volunteers in warm conversation, berry magenta backdrop, bold orange and cream accents. |
| knowledge-safety.avif | 1024x768 | Bold editorial 3D illustration of a hand holding a glossy smartphone with an abstract shield rising from it, tangerine backdrop, crimson and cream geometry, tactile layered shapes. |
| knowledge-banner.avif | 1536x640 | Wide abstract 3D illustration of layered signal waves and translucent panels flowing through a dark studio, vivid magenta, coral and marigold forms, glossy tactile surfaces, science and systems feel. |
| scams-signals.avif | 1024x768 | Bold editorial 3D illustration of an abstract trap made of glossy hooks and floating message shapes, deep crimson and magenta backdrop, cream and coral geometry, clear metaphor for a scam signal. |
| educators-group.avif | 1344x768 | Wide editorial scene of a warm classroom workshop, a facilitator beside a small group of adults in a semicircle, sunny marigold backdrop, bold crimson and cream accents. |
| pathways-steps.avif | 1024x768 | Bold editorial 3D illustration of a winding path of glossy steps and floating milestone shapes, berry magenta and coral backdrop, cream spheres and marigold arches, tactile architectural geometry. |
| glossary-concept.avif | 1024x768 | Bold editorial 3D illustration of connected glossy nodes and translucent modules forming a clean concept network, deep berry backdrop, marigold and cream geometry, structured minimal composition. |

## Page slots

Home and /courses

- Course cards and the right-edge course track use the four course visuals:
  course-hero (first hour), course-prompt (work), educators-group (teaching),
  course-community (full programme).

/courses/first-hour-ai and the shared course template

- Hero: course-hero.
- Module and lesson cards: course-prompt, course-check, knowledge-words,
  pathways-steps, scams-signals in order.

/knowledge-base

- Feature rows: knowledge-words, course-prompt, knowledge-safety.
- Guide grid: glossary-concept, course-check, knowledge-words,
  course-community, educators-group, knowledge-partners.
- Wide banner: knowledge-banner.

/workshops

- Listing feature and detail hero: workshops-session and course-community.

Glossary

- Featured term card: glossary-concept.
- Split spotlight keeps the native model-versus-chatbot diagram.

Scam checker

- Four overview cards: course-check, course-prompt, scams-signals,
  knowledge-words.
- Example strip thumbnails: knowledge-safety, course-prompt, scams-signals.

/for-educators

- Hero: educators-group.
- Pillar showcases: course-community and knowledge-banner.
- Cards and splits: course-hero, course-check, knowledge-words,
  knowledge-partners, workshops-session, course-prompt, pathways-steps.
- Closing resources: scams-signals, knowledge-banner, course-community.

/pathways

- Hero: pathways-steps.
- Pathway showcases: course-hero, knowledge-partners, workshops-session,
  knowledge-banner.
- Pathway cards: course-prompt, scams-signals, knowledge-safety,
  course-check, knowledge-words, glossary-concept, educators-group,
  course-community, knowledge-partners, pathways-steps.

## Rules for new images

- Never bake text, letters, logos, UI or watermarks into the artwork.
- Keep the subject centred with generous negative space for card crops.
- Use one saturated backdrop per image and keep cream as the contrast neutral.
- Avoid green and blue except for incidental reflections on glass.
- Export as AVIF at the sizes above and add the asset to
  `src/data/editorial-visuals.ts` with descriptive alt text.
