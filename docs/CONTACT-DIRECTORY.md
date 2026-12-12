# Contact page and teaching directory

The contact page is an editorial directory, not a single email block. It loads
hubs and educators from D1, filters them in the browser, and stores enquiries
for follow-up.

## Schema

`migrations/0005_educators.sql` creates:

- `teaching_locations` — city, area, country, region_group, venue name and
  address, status (`active` or `upcoming`), availability, languages,
  specialties, summary and sort order.
- `educators` — location_id, name, role, focus, email, languages, specialties,
  availability and sort order.
- `contact_enquiries` — name, email, topic, subject_type (`team`, `educator` or
  `location`), subject_id, subject_label, message and created_at.

`migrations/0006_educators_seed.sql` seeds six hubs and seven educators:
Inverness and the Scottish Highlands, Edinburgh and the Central Belt, London,
Dublin (upcoming), Toronto and Sydney (upcoming). All seeds are idempotent.

`src/lib/contact/schema.ts` runs both files once per isolate so local dev and a
fresh database work without a manual migration.

## Search and filters

The page renders every hub and educator, then filters the DOM in place:

- the search field matches name, role, focus, city, area, country, venue,
  languages, specialties and availability;
- region pills filter by `region_group` (UK, Ireland, North America,
  Asia-Pacific);
- the result count updates live, and a reset pill appears when no educator
  matches;
- the clear button inside the search field appears only when there is a query.

No results are fetched on each keystroke, so filtering is instant and works
without a page reload.

## Inquiry flow

Each educator card has a Contact educator link that jumps to the enquiry form
and preselects that educator. Hub cards do the same for the location. The form
posts to `/api/contact`, which resolves the subject against D1 (never trusting a
label from the browser), stores the enquiry and redirects to a confirmation
state.

## Adding a hub or educator

Insert a row into `teaching_locations` and its educators into `educators`, or add
them to a new migration. `region_group` must match one of the filter regions in
`src/lib/contact/types.ts` (REGION_ORDER) or the pill will not appear. Status is
`active` or `upcoming`.

## Notes

- There is no email delivery from the form; enquiries are stored in D1 for the
  team to answer from the inbox.
- Educator names, roles and emails in the seed are starter content and should be
  replaced with real team details before launch.
