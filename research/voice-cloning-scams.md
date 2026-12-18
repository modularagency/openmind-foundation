# Research log — Voice cloning scams

- **Project:** OpenMind Foundation (openmind.foundation)
- **Platform:** Astro + EmDash on Cloudflare Workers/D1
- **Primary keyword:** voice cloning scams
- **Slug:** `voice-cloning-scams`
- **Audience:** everyday people, especially older adults and beginners
- **Intent:** informational / practical safety guide
- **Angle:** A calm beginner-to-advanced ladder: verify the voice by hanging up and calling back, then harden the household and your own voice.
- **Date:** 17 December 2026
- **Drafting model:** `google/gemma-4-e4b` on the Mac mini local OpenAI-compatible server (`http://192.168.1.120:1234/v1`), edited and fact-checked against the sources below.
- **Maxwell seed:** `20261217openmind-foundationvoice-cloning-scams` (`bab87d2fb8dbfa995553902d6cd7f060cfcfb0337dd6a84b3291e7f384fc5704`)
- **Seed axes:** cold-open scene; beginner-to-advanced ladder; standard rhythm; process-led; forward look; Versus headline; lists-minimal; plain descriptive subheads; second person (first-person plural only for genuine work).

## Sources (fetched and verified on 17 December 2026)

| # | Claim / use | Publisher | Author | Date | URL | Accessed |
|---|---|---|---|---|---|---|
| 1 | New National Trading Standards evidence: criminals use AI to clone voices and set up unauthorised direct debits; “lifestyle survey” calls collect personal, health and financial information; simulated consent deceives banks/businesses; victims often do not realise payments are taken; advice on call-backs, caller ID spoofing, call blocking, TPS, 7726, report@phishing.gov.uk, Report Fraud 0300 123 2040 / reportfraud.police.uk | Royal Borough of Greenwich (reporting National Trading Standards evidence) | Royal Borough of Greenwich | 11 February 2026 | https://royalgreenwich.gov.uk/news/2026/phone-scam-uses-ai-clone-victims-voices | 17 December 2026 |
| 2 | Voice cloning scams definition and support: cloned voices used to impersonate someone in trouble or a public figure; block number; forward call/number to 7726 via Ofcom guidance; call the person on their usual number; agree code words; avoid sharing videos/audio publicly; keep social media private; avoid unknown calls and ask provider to block/reject anonymous numbers | Police Scotland | Police Scotland | Page copyright 2026; no visible publication date | https://scotland.police.uk/advice/scams-and-frauds/voice-cloning-scams | 17 December 2026 |
| 3 | Family emergency scams: scammers may use digital tools to clone a loved one’s voice or create fake videos; urgent money requests for bail/car repairs; use social-media details; pressure secrecy; payment via wire, cryptocurrency, payment app or gift card; slow down, hang up, call another family member/friend, never send money to someone insisting on those methods; report to ReportFraud.ftc.gov | Federal Trade Commission (US) | BCP Staff | 18 November 2026 | https://consumer.ftc.gov/consumer-alerts/2026/11/grandpa-i-need-your-help-how-spot-and-avoid-grandkid-scams | 17 December 2026 |
| 4 | If suspicious call: hang up; do not call back unknown/premium numbers; pause; only call back numbers from official website/account statement; forward scam call number to 7726 (free, alerts provider). If suspicious text: do not click/reply; report SMS to 7726; app messages use app block/report. If shared information/sent money: contact bank immediately, call 159 where supported, report Report Fraud online/0300 123 2040 or Police Scotland 101; if clicked link/installed something contact mobile provider and avoid banking apps until safe | Ofcom | Ofcom | Published 15 July 2026; updated 24 August 2026 | https://www.ofcom.org.uk/phones-and-broadband/scam-calls-and-messages/what-to-do-about-a-scam-call-text-or-message | 17 December 2026 |
| 5 | Scam warning signs: unexpected contact, requests for personal/financial details, suspicious links, pressure to keep it secret, urgency, too good to be true; number spoofing makes caller ID look like a bank/HMRC/delivery/government/Ofcom; Ofcom requires phone companies to block calls from abroad falsely displaying a UK landline number, though some get through; genuine callers do not pressure immediate action | Ofcom | Ofcom | Published 15 July 2026 | https://www.ofcom.org.uk/phones-and-broadband/scam-calls-and-messages/types-of-scam-calls-texts-and-messages | 17 December 2026 |
| 6 | AI can copy a voice from as little as 3 seconds of audio (e.g. from an online video); agree a safe phrase with close family and never share it by text or online; hang up and call back on an existing number; be wary of friendly “survey” calls that collect personal details and record your voice; check credit report, ask about Cifas Protective Registration, ask bank to switch off voice ID | Age UK | Age UK | Page undated; retrieved 2026 | https://www.ageuk.org.uk/information-advice/money-legal/scams-fraud/ai-scams/ | 17 December 2026 |
| 7 | If personal information shared: contact bank; change reused passwords; run antivirus if a link/software was opened; tell employer IT if work device; report money loss to Report Fraud / Police Scotland | National Cyber Security Centre | NCSC | Published 26 November 2021; reviewed 5 September 2022; v2.0 | https://www.ncsc.gov.uk/collection/phishing-scams/what-to-do | 17 December 2026 |

## Source notes / two-source checks

- The family-emergency voice-clone pattern is supported by FTC (2026) and Age UK (2026); the call-back/verification habit is supported by Police Scotland, Ofcom and FTC.
- The newer UK direct-debit angle is attributed specifically to National Trading Standards evidence reported by Royal Greenwich (11 February 2026); not generalised beyond that source.
- Reporting routes and numbers are from Ofcom (updated 24 August 2026) and Royal Greenwich (11 February 2026). The 7726 route is for forwarding suspicious call numbers/texts; WhatsApp/other app messages use in-app block/report.
- Age UK’s “as little as 3 seconds” is attributed in prose as an Age UK guide note, not presented as an Ofcom statistic.
- No invented statistics, clients, testimonials, or personal anecdotes.

## Internal link targets verified (HTTP 200, 17 December 2026)

- https://openmind.foundation/scam-checker
- https://openmind.foundation/scam-checker/protect-yourself
- https://openmind.foundation/news/six-scam-messages-this-month
- https://openmind.foundation/cheat-sheets

## External link checks (HTTP 200, 17 December 2026)

All candidate URLs were fetched live on 17 December 2026. The published article will use the Royal Greenwich/NTS, Ofcom “what to do”, FTC, and Police Scotland links (one per relevant paragraph) and will keep the research log as the source record.

## Image plan and delivery

Three Vettriano illustrations (hero + inline-1 + inline-2), same article series (`--series voice-cloning-scams`) with a shared muted, tactile, domestic UK editorial look from `visual.md`. All prompts passed `vettriano lint`; Draw Things used the loaded Qwen Image 2.1 Turbo model profile (steps 8, cfg 1). Final prompts are saved in `.vettriano/prompts/` and the full attempts/QC/seed record is in `vettriano-log.json`.

- **Hero:** `public/media/news/voice-cloning-scams-hero-soundwave-handset.webp` (1200×675, 34 KB) — alt: “A glossy chrome telephone handset unspools into a soundwave ribbon around a glass prism with stacked lime and silver spheres.” Credit/caption: `Illustration: created with AI`. Replaced 18 December 2026 with the scoped Vettriano Glossy Art-Magazine Editorial recipe [A]–[F] (seed 1658395211; Acid Lime / Chartreuse + Brushed Silver; balanced stacked spheres; polished chrome + brushed aluminium; high overhead flat-lay; Acid Lime colour-block sweep). Previous photographic hero assets (`voice-cloning-scams-hero.webp`, `voice-cloning-scams-hero-landline.webp`) removed.
- **Inline-1:** `public/media/news/voice-cloning-scams-kitchen-table.webp` (1152×768, 36,550 bytes) — alt: “An older woman in a sage cardigan sits at a kitchen table with a notebook, landline phone and cup of tea.” Credit/caption: `Illustration: created with AI`. Seed 357871555; attempt 1 failed QC (photoreal portrait face and clipped phone), attempt 2 passed QC after changing to a seen-from-behind composition.
- **Inline-2:** `public/media/news/voice-cloning-scams-hall-table.webp` (1152×768, 46,836 bytes) — alt: “A landline phone on a wooden hall table beside a notebook, reading glasses, keys and a blue coat.” Credit/caption: `Illustration: created with AI`. Seed 1487985837; attempt 1 passed QC.

All three are WebP, ≤ 250 KB, with no text, logos or identifiable faces. PNG masters remain in `~/Pictures/drawthings-mcp/`.
