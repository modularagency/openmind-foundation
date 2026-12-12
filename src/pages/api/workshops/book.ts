import type { APIRoute } from "astro";
import {
	attachSession,
	createBooking,
	getWorkshopBySlug,
	seatsRemaining,
	cancelBooking,
} from "../../../lib/workshops/store";
import { createWorkshopCheckoutSession } from "../../../lib/workshops/stripe";
import { workshopDb } from "../../../lib/workshops/schema";
import { mergeEnv } from "../../../lib/payments";
import { workerBindings } from "../../../lib/worker-env";
import { publicOrigin } from "../../../lib/site";

export const prerender = false;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const POST: APIRoute = async ({ request }) => {
	const origin = publicOrigin(
		new URL(request.url).origin,
		import.meta.env.DEV,
	);

	let form: FormData | null = null;
	try {
		form = await request.formData();
	} catch {
		form = null;
	}

	const slug = String(form?.get("workshop_slug") ?? "").trim();
	const back = (query: string) =>
		Response.redirect(
			`${origin}/workshops/${encodeURIComponent(slug || "")}?${query}`,
			303,
		);

	const name = String(form?.get("name") ?? "").trim().slice(0, 120);
	const email = String(form?.get("email") ?? "").trim().toLowerCase();
	const seats = Number.parseInt(String(form?.get("seats") ?? "1"), 10);
	const accessibility = String(form?.get("accessibility") ?? "")
		.trim()
		.slice(0, 600);
	const contribution = String(form?.get("contribution") ?? "").trim();

	if (!slug || !name || name.length < 2 || !EMAIL.test(email)) {
		return back("error=details");
	}
	if (!Number.isInteger(seats) || seats < 1 || seats > 6) {
		return back("error=seats");
	}

	const db = workshopDb();
	if (!db) return back("error=unavailable");

	const workshop = await getWorkshopBySlug(db, slug);
	if (!workshop) return back("error=missing");

	if (await seatsRemaining(db, workshop) < seats) {
		return back("error=full");
	}

	const base = {
		workshop,
		name,
		email,
		seats,
		accessibilityNotes: accessibility || null,
	};

	// Free RSVP: confirm immediately, still inside the atomic capacity check.
	if (workshop.pricing_mode === "free") {
		const booking = await createBooking(db, {
			...base,
			status: "confirmed",
			amount: 0,
		});
		if (!booking) return back("error=full");
		return Response.redirect(
			`${origin}/workshops/confirmed/${booking.id}`,
			303,
		);
	}

	let amount = workshop.price_gbp * seats;

	if (workshop.pricing_mode === "pwyc") {
		const minimum = workshop.min_contribution_gbp ?? 100;
		const pounds = Number.parseFloat(contribution.replace(/[^0-9.]/g, ""));
		const perSeat = Number.isFinite(pounds)
			? Math.round(pounds * 100)
			: (workshop.suggested_contribution_gbp ?? minimum);
		if (perSeat < minimum) return back("error=contribution");
		amount = Math.min(perSeat, 100_000) * seats;
	}

	const env = mergeEnv(workerBindings);
	if (!env.STRIPE_SECRET_KEY) {
		console.warn("[workshops] STRIPE_SECRET_KEY is not set");
		return back("error=config");
	}

	const booking = await createBooking(db, {
		...base,
		status: "held",
		amount,
	});
	if (!booking) return back("error=full");

	try {
		const session = await createWorkshopCheckoutSession({
			workshop,
			booking,
			amount,
			origin,
			secretKey: env.STRIPE_SECRET_KEY,
		});
		if (session.sessionId) {
			await attachSession(db, booking.id, session.sessionId);
		}
		return Response.redirect(session.url, 303);
	} catch (error) {
		console.error("[workshops] checkout failed", error);
		await cancelBooking(db, booking.id);
		return back("error=stripe");
	}
};
