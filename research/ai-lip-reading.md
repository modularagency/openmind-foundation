# Research log — AI lip-reading

- **Project:** OpenMind Foundation (openmind.foundation)
- **Platform:** Astro + EmDash on Cloudflare Workers/D1
- **Primary keyword:** AI lip-reading
- **Slug:** `ai-lip-reading`
- **Audience:** everyday people, especially older adults, disabled people, carers and beginners in Scotland and the UK
- **Intent:** informational explainer
- **Angle:** AI lip-reading is a genuine accessibility aid with real limits; most street cameras are not secretly transcribing conversations, but short sensitive phrases, reflections, device permissions and viral silent clips still deserve quiet care.
- **Date:** 18 December 2026
- **Maxwell seed:** `20261218openmind-foundationai-lip-reading` (`91615d0de90ac474f167ab070febe71e0696cb154c8231144775b5e48d3cc498`)
- **Seed axes:** striking statistic; explainer; punchy rhythm; example-led; conversational question close; Versus headline; lists-minimal (one practical bullet list retained per brief); plain descriptive subheads; second person; metaphor budget 2.
- **Drafting note:** drafted and edited directly against the verified sources below; no LM Studio model was loaded or used (per the updated free-first routing rules).
- **Fieldnotes:** none used.

## Sources (fetched and verified on 18 December 2026)

| # | Claim / use | Publisher | Author | Date | URL | Accessed |
|---|---|---|---|---|---|---|
| 1 | More than 18 million adults in the UK are deaf or have hearing loss | RNID | RNID | Page last updated 6 November 2026 | https://rnid.org.uk/information-and-support/deaf-awareness/ | 18 December 2026 |
| 2 | RNID meetings guidance: people who lipread need to see lip patterns and facial expressions; camera on and close; do not cover mouth, chew gum or eat while speaking; automated captions are not 100% accurate; hearing participants can turn captions on too so errors can be clarified | RNID | RNID | Page last updated 2 July 2026 | https://rnid.org.uk/employers-and-professionals/accessible-meetings | 18 December 2026 |
| 3 | Lipreading is recognising lip shapes, patterns and facial expressions; it requires guesswork and can be tiring; speakers should face the person, ensure good lighting, not over-exaggerate speech or cover their face | RNID | RNID | Page last updated 24 July 2026 | https://rnid.org.uk/information-and-support/deaf-awareness/making-your-event-deaf-aware | 18 December 2026 |
| 4 | RNID Accessibility Assistant: AI models analyse audio, video, transcription and chat in a video meeting and prompt participants to speak one at a time, keep cameras on where appropriate so attendees can lipread, flag captions use, flag poor lighting or unclear faces, and report issues; co-designed with RNID Research Panel, supported by Google.org since June 2025 | RNID | RNID | 16 November 2026 | https://rnid.org.uk/2026/11/developing-a-new-accessibility-ai-app-for-virtual-meetings | 18 December 2026 |
| 5 | Speech-to-text apps are designed for everyday personal use and are unregulated; for work, healthcare or formal settings RNID recommends regulated communication support such as speech-to-text reporters or Relay UK | RNID | RNID | Page last updated 30 January 2026 | https://rnid.org.uk/information-and-support/technology-and-products/speech-to-text-smartphone-apps | 18 December 2026 |
| 6 | Visual speech recognition converts lip movements into text; in English /p/, /b/ and /m/ are nearly indistinguishable visually; model trained on LRS3 dataset (433 hours); reported word error rate 19.4%, lowest among methods using only LRS3 as labelled training data; possible uses include noisy industrial sites and communication support for deaf and hard-of-hearing people; longer-term aim is smaller models for devices and wearables without internet | KAIST News Center (Professor Yong Man Ro's team; first author Jeong Hun Yeo) | KAIST | 16 November 2026 | https://news.kaist.ac.kr/site/newsen/html/news?skey=prof&sval=Yong+Man+Ro | 18 December 2026 |
| 7 | Viral silent-video lip-reading claims tested; many clips of unclear origin and questionable veracity, reposted without context; some viral clips removed; lip-tracking graphics sometimes obscure speakers' mouths; reporter's own test of silent TV clips yielded poor results and the model guessed pasta or a project benchmark with "very low" confidence; some transcripts may rely on public context rather than lip movement alone; OpenAI did not respond to request for comment | The Verge | Robert Hart | 17 December 2026, 6:53 PM UTC | https://www.theverge.com/ai-artificial-intelligence/1058449/openai-gpt-astra-surveillance-machine | 18 December 2026 |
| 8 | AI captions/transcripts widely used in workplaces; captions are not always perfect and transcripts need review before sharing; voice assistance can help people with physical/motor disabilities and blind or visually impaired people | AbilityNet | Freya Robinson | 3 August 2026 | https://abilitynet.org.uk/news-blogs/5-ways-ai-can-help-disabled-people-workplace | 18 December 2026 |
| 9 | Surveillance Camera Code of Practice: 12 principles including defined purpose/legitimate aim, privacy/DPIA, transparency and signage, governance, policies, data minimisation, safeguards, standards, secure storage, regular review, effectiveness and accuracy; applies to local authority surveillance in England and Wales; switching on recognition technologies without an operational requirement or DPIA listed as a misuse | GOV.UK — Biometrics and Surveillance Camera Commissioner | Biometrics and Surveillance Camera Commissioner | Updated 25 August 2026 | https://www.gov.uk/government/publications/surveillance-camera-code-of-practice-guidance-for-local-authorities/surveillance-camera-code-of-practice-a-guide-for-local-authorities-accessible | 18 December 2026 |
| 10 | UK GDPR Article 6: lawful bases include consent, public task and legitimate interests; consent is not the only basis | legislation.gov.uk | UK Government | Current revised text, fetched 18 December 2026 | https://www.legislation.gov.uk/eur/2016/679/article/6 | 18 December 2026 |
| 11 | UK GDPR Article 9: biometric data for the purpose of uniquely identifying a natural person is special category data and is prohibited unless a specific condition applies | legislation.gov.uk | UK Government | Current revised text, fetched 18 December 2026 | https://www.legislation.gov.uk/eur/2016/679/article/9 | 18 December 2026 |
| 12 | UK GDPR Article 13: controllers must tell people the purposes and legal basis for processing their personal data, and other transparency information | legislation.gov.uk | UK Government | Current revised text, fetched 18 December 2026 | https://www.legislation.gov.uk/eur/2016/679/article/13 | 18 December 2026 |
| 13 | Scottish Biometrics Commissioner's functions cover biometrics for policing and criminal justice only; they do not extend to public-space CCTV; there is currently no oversight of public space CCTV surveillance in Scotland | Scottish Biometrics Commissioner | Scottish Biometrics Commissioner | © 2026, fetched 18 December 2026 | https://biometricscommissioner.scot/frequently-asked-questions/biometrics-faqs | 18 December 2026 |

## Two-source / attribution checks

- The accessibility upside is documented by RNID (Nov 2026 app update; July 2026 meetings guidance; Jan 2026 speech-to-text apps) and AbilityNet (Aug 2026).
- The lab-versus-everyday gap is documented by KAIST (Nov 2026 reported 19.4% word error rate and phoneme ambiguity) and The Verge (Dec 2026 replication tests).
- The viral-clip caution is attributed directly to The Verge's December 2026 test and is hedged where evidence is uncertain ("may have leaned on public interviews").
- UK data-protection rules are grounded in the official GOV.UK Surveillance Camera Code of Practice guidance and the UK GDPR text on legislation.gov.uk; Scotland's oversight gap is attributed directly to the Scottish Biometrics Commissioner's FAQ.

## Internal link targets verified (HTTP 200, 18 December 2026)

- https://openmind.foundation/news/ai-accessibility-tools
- https://openmind.foundation/news/why-ai-makes-things-up
- https://openmind.foundation/scam-checker
- https://openmind.foundation/cheat-sheets

## External links used in article (5, all fetched live on 18 December 2026)

- RNID meetings guidance: https://rnid.org.uk/employers-and-professionals/accessible-meetings
- KAIST News: https://news.kaist.ac.kr/site/newsen/html/news?skey=prof&sval=Yong+Man+Ro
- The Verge: https://www.theverge.com/ai-artificial-intelligence/1058449/openai-gpt-astra-surveillance-machine
- GOV.UK surveillance camera code guide: https://www.gov.uk/government/publications/surveillance-camera-code-of-practice-guidance-for-local-authorities/surveillance-camera-code-of-practice-a-guide-for-local-authorities-accessible
- UK GDPR Article 9: https://www.legislation.gov.uk/eur/2016/679/article/9

## Image plan and delivery

Three Glossy Art-Magazine Editorial illustrations generated via the scoped Vettriano OpenMind profile (`project: "openmind"`), with full 6-part recipes [A]–[F] and seedAxes in `vettriano-log.json`.

- **Hero:** `public/media/news/ai-lip-reading-hero-soundwave.webp` (1200×675) — alt: “Sculptural cobalt-blue acoustic soundwave coils stand on a matte clay base against a dark charcoal studio backdrop.” Seed 1545114308. Cobalt Blue on pure black/deep charcoal; sweeping glossy ribbons; lacquered resin + soft matte clay; tight macro detail; seamless dark charcoal backdrop.
- **Inline-1:** `public/media/news/ai-lip-reading-inline-1-acoustic-lens.webp` (1152×768) — alt: “A rippled glass acoustic lens and microphone grille sit inside interlocking tangerine rings on a white plaster plinth.” Seed 1558138046. Electric Tangerine + Soft Off-White; interlocking torus rings; blown glass + fine architectural plaster; straight-on gallery elevation; tangerine colour-block sweep.
- **Inline-2:** `public/media/news/ai-lip-reading-inline-2-soundwave-stack.webp` (1152×768) — alt: “Stacked coral-pink soundwave arcs rest beside a clear glass acoustic lens and silver microphone capsule under glass arches.” Seed 79683503. Coral Pink + Clear Glass; curved translucent acrylic arches; iridescent acrylic + velvety rubber; dynamic three-quarter isometric; soft two-tone coral/clear-glass gradient.

All three passed Vettriano OpenMind prompt lint and QC (no text, logos or watermarks; clean edges; literal acoustic subject).
