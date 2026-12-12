# Paid courses

Foundation Artificial Intelligence is the first paid course. It is stored in D1
rather than the EmDash collections, because it needs enrolments, per-lesson
progress and payment state alongside the storefront copy.

Everything in this file is implemented. The last section lists what still has to
be set by hand before real money moves.

## Schema

Migrations live in `migrations/` and are the source of truth:

- `0001_learning.sql` creates `courses`, `course_modules`, `course_lessons`,
  `enrollments`, `lesson_progress` and `webhook_events`, plus indexes.
- `0002_learning_seed.sql` inserts the flagship course, four modules and twelve
  lessons, and is idempotent.

`src/lib/learning/schema.ts` imports both files as raw SQL and runs them before
the first learning query, once per worker isolate. That keeps local dev and a
fresh database working without a manual step, and it is a no-op after
`wrangler d1 migrations apply`.

Prices are pence: `price_gbp = 4900` renders as £49 and is sent to Stripe as
`unit_amount: 4900` with `currency: gbp`.

## Stripe flow

1. The course page posts only `course_slug` to `/api/learning/checkout`.
2. The endpoint looks the course up in D1, refuses unpublished or zero-price
   rows, and builds the Checkout Session server-side with the database price,
   title and subtitle. A tampered form cannot change the amount.
3. Stripe collects the email and card. Success returns to
   `/checkout/success?session_id=...`, cancel to `/checkout/cancelled`.
4. `/api/stripe-webhook` verifies the signature with `STRIPE_WEBHOOK_SECRET`,
   claims the event id in `webhook_events` (idempotent), then:
   - `checkout.session.completed` / `async_payment_succeeded` creates or
     reactivates the enrolment from the session metadata and email, keeping the
     same row on retries and re-purchases;
   - `charge.refunded` and `charge.dispute.created` set the enrolment to
     `refunded` or `revoked`, which removes access without deleting history.
   A handler failure releases the event claim so Stripe can retry.
5. The success page verifies the session with Stripe when a secret key is
   present, otherwise trusts the webhook ledger. Either way it is idempotent and
   signs the learner in.

## Learner identity and sessions

Learners are identified by the email Stripe collected at checkout. A signed,
HTTP-only cookie (`omf_learn`, HMAC-SHA256 with `LEARNING_SESSION_SECRET`,
thirty days) carries that identity. It is deliberately separate from EmDash's
editor login and from any future member auth: `src/lib/learning/session.ts` is
the only place that reads or writes it.

Access rules live in one place each:

- `findActiveEnrollment` gates progress writes.
- The lesson page allows a lesson when the learner is enrolled or the lesson
  has `is_preview = 1`; otherwise it redirects to the course page.
- Public course pages never require a session.

## Progress and reporting

`lesson_progress` stores one row per learner and lesson, with `completed`,
`progress_percent` and `last_position_seconds`. Marking a lesson complete or not
done is a form post to `/api/learning/progress`, which redirects back to the
lesson. Course percentage is completed lessons divided by all lessons.

Reporting:

- `/reporting?token=ADMIN_REPORT_TOKEN` renders platform totals, revenue,
  enrolment states, completion rates per module and recent payment events.
- `/api/reports/course/<slug>` returns the same data as JSON, with either
  `?token=` or `Authorization: Bearer ...`. Without a token the page returns 404
  and the API returns 401.

## Environment and one-off setup

Set these as Worker secrets with `npx wrangler secret put <NAME>`:

- `STRIPE_SECRET_KEY` — Checkout session creation and success-page verification.
- `STRIPE_WEBHOOK_SECRET` — webhook signature verification.
- `LEARNING_SESSION_SECRET` — signs learner cookies. Generate with
  `openssl rand -hex 32`.
- `ADMIN_REPORT_TOKEN` — protects `/reporting` and the reports API. Generate
  with `openssl rand -hex 16`.

Stripe dashboard:

1. Add a webhook endpoint at `https://openmind.foundation/api/stripe-webhook`.
2. Subscribe to `checkout.session.completed`,
   `checkout.session.async_payment_succeeded`, `checkout.session.expired`,
   `charge.refunded` and `charge.dispute.created`. The expired event also
   releases in-person seat holds; see docs/WORKSHOPS.md.
3. Copy the signing secret into `STRIPE_WEBHOOK_SECRET`.

Database:

- `npx wrangler d1 migrations apply openmind-foundation-db --remote` is optional
  because the app creates and seeds the schema on first use. Run it if you want
  the schema created before the first request.
- `npx wrangler d1 execute openmind-foundation-db --remote --command "SELECT ..."`
  for production queries.

Local development:

- Put the four values in `.dev.vars` (gitignored) for `wrangler dev`, or `.env`
  for `astro dev`.

## Known limits

- There is no email delivery, so there is no password reset or magic link. A
  returning learner on a new device opens the course link from their Stripe
  receipt to get a fresh cookie.
- Course content lives in D1, not EmDash. Editing lesson copy currently means
  SQL. A small EmDash plugin or admin route would be the next step.
- Prices are single-purchase only; there is no coupon or subscription support.
