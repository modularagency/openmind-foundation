import type { APIRoute } from "astro";
import {
	recordBooking,
	type BookingDatabase,
	type CheckoutSessionSummary,
} from "../../lib/bookings";
import {
	activateEnrollment,
	claimWebhookEvent,
	releaseWebhookEvent,
	revokeEnrollmentByPaymentIntent,
} from "../../lib/learning/enrollment";
import { getCourseById, getPublishedCourse } from "../../lib/learning/catalog";
import { learningDb } from "../../lib/learning/schema";
import { mergeEnv } from "../../lib/payments";
import { workerBindings } from "../../lib/worker-env";
import { verifyStripeSignature } from "../../lib/stripe-signature";
import {
	confirmBooking,
	expireBooking,
	refundBookingByPaymentIntent,
} from "../../lib/workshops/store";

export const prerender = false;

const json = (body: unknown, status = 200) =>
	new Response(JSON.stringify(body), {
		status,
		headers: { "Content-Type": "application/json" },
	});

interface StripeEvent {
	id?: string;
	type?: string;
	data?: { object?: Record<string, unknown> };
}

interface ChargeSummary {
	payment_intent?: string | { id?: string } | null;
	amount_refunded?: number | null;
}

function paymentIntentOf(charge: ChargeSummary | undefined): string | null {
	if (!charge) return null;
	if (typeof charge.payment_intent === "string") return charge.payment_intent;
	return charge.payment_intent?.id ?? null;
}

export const POST: APIRoute = async ({ request }) => {
	const env = mergeEnv(workerBindings);
	const secret = env.STRIPE_WEBHOOK_SECRET;

	if (!secret) {
		console.warn("[payments] STRIPE_WEBHOOK_SECRET is not set");
		return json({ error: "webhook not configured" }, 503);
	}

	const payload = await request.text();
	const signature = request.headers.get("stripe-signature");

	if (!signature) return json({ error: "missing signature" }, 400);

	const valid = await verifyStripeSignature({
		payload,
		header: signature,
		secret,
	});
	if (!valid) return json({ error: "invalid signature" }, 400);

	let event: StripeEvent;
	try {
		event = JSON.parse(payload) as StripeEvent;
	} catch {
		return json({ error: "invalid payload" }, 400);
	}

	const handled = new Set([
		"checkout.session.completed",
		"checkout.session.async_payment_succeeded",
		"checkout.session.expired",
		"charge.refunded",
		"charge.dispute.created",
	]);

	if (!event.type || !handled.has(event.type)) {
		return json({ received: true, ignored: true });
	}

	const db = learningDb();
	if (!db) {
		console.error("[payments] DB binding unavailable");
		return json({ error: "database unavailable" }, 500);
	}

	// Claim the event id first so Stripe retries cannot double-apply it.
	if (event.id) {
		const claimed = await claimWebhookEvent(db, {
			eventId: event.id,
			eventType: event.type,
		});
		if (!claimed) return json({ received: true, duplicate: true });
	}

	try {
		if (event.type === "checkout.session.expired") {
			const expired = event.data?.object as
				| { metadata?: Record<string, string | null> }
				| undefined;
			const bookingId = expired?.metadata?.booking_id ?? null;
			if (bookingId) await expireBooking(db, bookingId);
			return json({ received: true, released: Boolean(bookingId) });
		}

		if (
			event.type === "checkout.session.completed" ||
			event.type === "checkout.session.async_payment_succeeded"
		) {
			const raw = event.data?.object as
				| (CheckoutSessionSummary & {
						client_reference_id?: string | null;
				  })
				| undefined;

			if (!raw || typeof raw.id !== "string") {
				if (event.id) await releaseWebhookEvent(db, event.id);
				return json({ error: "missing session" }, 400);
			}

			const metadata = (raw.metadata ?? {}) as Record<string, string | null>;
			const paymentIntent =
				typeof raw.payment_intent === "string"
					? raw.payment_intent
					: (raw.payment_intent?.id ?? null);

			const session = {
				id: raw.id,
				payment_intent: paymentIntent,
				amount_total: raw.amount_total ?? null,
				currency: raw.currency ?? null,
				customer_email: raw.customer_email ?? null,
				customer_details: raw.customer_details ?? null,
				payment_status: raw.payment_status ?? null,
				metadata: {
					tier: metadata.tier ?? null,
					course: metadata.course ?? null,
					course_id: metadata.course_id ?? null,
					course_slug: metadata.course_slug ?? null,
					email: metadata.email ?? null,
				},
			};

			// In-person workshop hold: confirm it and stop there.
			const workshopBookingId = metadata.booking_id ?? null;
			if (workshopBookingId) {
				const confirmed = await confirmBooking(db, workshopBookingId, {
					id: raw.id,
					payment_intent: paymentIntent,
					amount_total: raw.amount_total ?? null,
				});
				if (!confirmed) {
					if (event.id) await releaseWebhookEvent(db, event.id);
					return json({ error: "workshop booking not found" }, 422);
				}
				return json({ received: true, booking: workshopBookingId });
			}

			const courseId = metadata.course_id ?? null;
			const courseSlug = metadata.course_slug ?? null;
			const course =
				(courseId ? await getCourseById(db, courseId) : null) ??
				(courseSlug ? await getPublishedCourse(db, courseSlug) : null);

			if (course) {
				const enrollment = await activateEnrollment(db, session, course.id);
				if (!enrollment) {
					if (event.id) await releaseWebhookEvent(db, event.id);
					return json({ error: "no learner email on session" }, 422);
				}
				return json({ received: true, enrollment: enrollment.id });
			}

			// Workshop bookings keep their existing ledger.
			await recordBooking(
				db as unknown as BookingDatabase,
				raw,
				event.id ?? null,
			);
			return json({ received: true });
		}

		// Refunds and disputes take course access away.
		const object = event.data?.object as ChargeSummary | undefined;
		const paymentIntent = paymentIntentOf(object);
		const status = event.type === "charge.dispute.created" ? "revoked" : "refunded";
		const [revokedCourse, refundedSeats] = await Promise.all([
			revokeEnrollmentByPaymentIntent(db, paymentIntent, status),
			refundBookingByPaymentIntent(db, paymentIntent),
		]);
		return json({
			received: true,
			revoked: revokedCourse,
			workshopRefunds: refundedSeats,
		});
	} catch (error) {
		console.error("[payments] webhook handling failed", error);
		if (event.id) await releaseWebhookEvent(db, event.id);
		return json({ error: "handler failed" }, 500);
	}
};
