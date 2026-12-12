# In-person workshops and meetups

Three pricing modes share one booking flow:

- fixed: a set price per seat, paid by card through Stripe Checkout.
- pwyc: pay what you can, with a minimum and a suggested amount per seat.
- free: an RSVP confirmed immediately, still capped by capacity.

All money is stored in pence: 6500 = £65.00.

## Schema

`migrations/0003_workshops.sql` creates:

- `workshops` — slug, title, summary, description, venue name/address/city,
  starts_at and ends_at (UTC ISO), capacity, pricing_mode, price_gbp,
  min_contribution_gbp, suggested_contribution_gbp, is_published, created_at.
- `workshop_bookings` — workshop_id, attendee name and email, seats_booked,
  pricing_mode, amount_paid_gbp, status, hold_expires_at, Stripe session and
  payment intent ids, accessibility_notes, checked_in, created_at.

`migrations/0004_workshops_seed.sql` seeds three upcoming sessions, so every
pricing mode can be tested straight away:

- Foundation Artificial Intelligence: Hands-On Local Session, Eden Court
  Theatre, Inverness, 20 February 2027, 24 seats, fixed £65.
- Everyday AI and Scam Safety: Drop-In Workshop, Inverness Library,
  13 March 2027, 30 seats, pay what you can from £5, suggested £15.
- Digital Safety for Families: Free Community Session, Elgin Town Hall,
  17 April 2027, 40 seats, free.

`src/lib/workshops/schema.ts` runs both files once per isolate, so a fresh D1
database works without a manual migration; `wrangler d1 migrations apply` is the
explicit alternative.

## Capacity and holds

Capacity is confirmed seats plus unexpired holds:

```
status = 'confirmed' OR (status = 'held' AND hold_expires_at > now)
```

`createBooking` makes the capacity check and the insert in one SQL statement, so
two people cannot both take the last seat. When the room is full the insert
changes zero rows and the form returns a full notice.

Paid bookings insert a `held` row with `hold_expires_at` fifteen minutes ahead,
then create a Stripe Checkout Session whose metadata carries `booking_id`,
`workshop_id` and `workshop_slug`. If Stripe fails, the hold is cancelled
immediately. Lapsed holds are marked `expired` lazily whenever capacity or
attendance is read, so nothing needs a cron job.

Free RSVPs skip Stripe and insert a `confirmed` row inside the same atomic
check.

## Stripe

- `/api/workshops/book` handles all three modes and redirects to checkout or
  straight to the confirmation page.
- `/api/stripe-webhook` confirms the held booking on
  `checkout.session.completed` and `async_payment_succeeded`, releases it as
  `expired` on `checkout.session.expired`, and marks it `refunded` on
  `charge.refunded` or `charge.dispute.created`. Events are claimed by id in
  `webhook_events`, so retries are safe.
- `/workshops/confirmed/<booking id>` shows the confirmation, verifies the
  session with Stripe when a secret key is available, and offers an `.ics`
  download at `/api/workshops/<booking id>/calendar`.

The calendar file is generated server-side with UTC start and end times, the
venue, the attendee and their access notes, and it is only served for confirmed
bookings.

## Attendance

`/workshops/<slug>/attendance?token=ADMIN_REPORT_TOKEN` shows confirmed and held
bookings, confirmed seats, seats remaining, contributions and ticket revenue,
who has checked in, and a check-in toggle per attendee. The toggle posts to
`/api/workshops/checkin`, which validates the same token and redirects back.

## Routes

- `/workshops` — listing with a featured session and date-led rows.
- `/workshops/<slug>` — session detail, facts, description and booking form.
- `/workshops/confirmed/<id>` — confirmation, processing and closed states.
- `/workshops/<slug>/attendance` — organizer view, token protected.
- `/api/workshops/book` — booking and hold creation.
- `/api/workshops/checkin` — check-in toggle.
- `/api/workshops/<id>/calendar` — `.ics` download.

## Go-live checklist

The workshop flow uses the same secrets as the paid courses:

- `STRIPE_SECRET_KEY` for Checkout and success-page verification.
- `STRIPE_WEBHOOK_SECRET` for signature checks.
- `ADMIN_REPORT_TOKEN` for attendance and reporting.

In the Stripe dashboard, subscribe the existing webhook endpoint to
`checkout.session.expired` as well as the four events already listed in
`docs/PAID-COURSES.md`.

## Known limits

- There is no waitlist table; full sessions point people at the enquiry form.
- Refunds are handled in Stripe and reflected by webhook; there is no self-serve
  cancel button yet, so a cancellation is done by email and a manual refund.
- Seats are capped at six per booking to keep the form simple.
- Dates are shown in Europe/London and stored in UTC.
