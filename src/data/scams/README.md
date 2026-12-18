# OpenMind Scam Checker data pipeline

This directory is the single source of truth for the scam intelligence library,
contacts and supporting registries. No runtime network calls are made: everything
is compiled into the Worker bundle.

## Files

- `types.ts` — `ScamRecord`, `CategoryId`, `Channel`, `PaymentMethod`, `RecoveryKey`, `SourceRef`.
- `categories.ts` — the six categories and their display descriptions.
- `group-a-investment.ts` — investment & romance-investment records.
- `group-b-impersonation.ts` — person/authority impersonation records.
- `group-c-account.ts` — account and identity compromise records.
- `group-d-messages.ts` — messages, links, task scams and sextortion.
- `group-e-everyday.ts` — marketplace, ticket, rental, pet and charity scams.
- `group-f-authority.ts` — government/utility and fake AI tool scams.
- `contacts.ts` — every phone number, email and support URL, with `tier` and `lastVerified`.
- `sources.ts` — source registry; records mint `SourceRef` objects via `sourceRefs(ids, date)`.
- `knowledge-base.ts` — versioned, source-grounded advisory entries for the triage chat (`src/lib/scam-chat.ts` retrieves them; no live scraping).
- `recovery.ts` — full recovery flows keyed by `RecoveryKey`.
- `glossary.ts` — plain-English glossary terms.
- `related.ts` — maps each category to relevant OpenMind articles and guides.
- `src/data/scripts/index.ts` — verification script library, safe-word guide and printable sheets.
- `src/lib/scam-triage.ts` — pure triage engine, risk tiers and output copy.

## Adding a scam record

1. Pick an existing category file and add a `ScamRecord` object with a unique `id` and `slug`.
2. Fill every required field. `redFlagPhrases` must be a real quoted example from a
   named source, or clearly prefixed `(Illustrative)`.
3. Reference contacts only by `ContactKey` (never paste phone numbers into copy).
4. Reference sources only by `SourceId` through `sourceRefs([...], "YYYY-MM-DD")`.
5. Set `lastReviewed` to the date the record was checked.
6. Add the record to `SCAM_RECORDS` in `index.ts` (or export it from the existing group file).
7. Run `npm run check`, `npm test`, and the link QA script (`npm run qa:scam-links`).

## Review cadence

Every quarter:

- Re-verify all phone numbers and URLs in `contacts.ts` and `sources.ts` and update `lastVerified`/`lastReviewed`.
- Refresh any statistics (always include organisation + year).
- Review scam examples and remove outdated wording.
- Update `src/pages/scam-checker/changelog.astro`.

## Source policy

Tier 1: government, regulator, police and public services.
Tier 2: industry bodies and official campaigns.
Tier 3: consumer and support organisations.
Tier 4: reputable journalism, used only for case examples, never for advice.

Where sources conflict, Tier 1 wins. Conflicts are flagged in review notes, not
silently merged.

## Audit intake from other websites

When adding advice from an external site, record:

- `url`, `organisation`, `tier`, `lastReviewed`
- the key claims extracted
- one or more mapped `ScamRecord` ids or slugs

Duplicate claims merge into the existing record. Claims that conflict with a Tier 1
source are flagged for review and not silently kept. Never add affiliate links, ads
or trackers to checker pages.
