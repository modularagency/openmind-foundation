import type { APIRoute } from "astro";
import {
	recordBooking,
	type BookingDatabase,
	type CheckoutSessionSummary,
} from "../../lib/bookings";
import { mergeEnv } from "../../lib/payments";
import { workerBindings } from "../../lib/worker-env";
import { verifyStripeSignature } from "../../lib/stripe-signature";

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

	if (
		event.type !== "checkout.session.completed" &&
		event.type !== "checkout.session.async_payment_succeeded"
	) {
		return json({ received: true, ignored: true });
	}

	const session = event.data?.object as CheckoutSessionSummary | undefined;
	if (!session || typeof session.id !== "string") {
		return json({ error: "missing session" }, 400);
	}

	const db = (workerBindings as { DB?: BookingDatabase } | undefined)?.DB;

	if (!db) {
		console.error("[payments] DB binding unavailable; cannot record booking");
		return json({ error: "database unavailable" }, 500);
	}

	try {
		await recordBooking(db, session, event.id ?? null);
	} catch (error) {
		console.error("[payments] failed to record booking", error);
		return json({ error: "store failed" }, 500);
	}

	return json({ received: true });
};
