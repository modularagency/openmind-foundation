import type { APIRoute } from "astro";
import { locationById } from "../../data/workshop-locations";
import { recordBookingRequest, type BookingDatabase } from "../../lib/bookings";
import { publicOrigin } from "../../lib/site";
import { workerBindings } from "../../lib/worker-env";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Non-charging workshop interest form. It stores a request in D1 and never
 * takes a payment or reserves a dated seat.
 */
export const POST: APIRoute = async ({ request }) => {
	const origin = publicOrigin(new URL(request.url).origin, import.meta.env.DEV);
	let form: FormData | null = null;
	try {
		form = await request.formData();
	} catch {
		form = null;
	}

	const locationId = String(form?.get("location") ?? "").trim();
	const name = String(form?.get("name") ?? "").trim().slice(0, 120);
	const email = String(form?.get("email") ?? "").trim().slice(0, 200);
	const notes = String(form?.get("notes") ?? "").trim().slice(0, 1000);
	const location = locationById(locationId);
	const back = (query: string) =>
		Response.redirect(
			`${origin}/book?${query}${location ? `&location=${location.id}` : ""}#booking`,
			303,
		);

	if (!location || !name || !EMAIL.test(email)) {
		return back("error=1");
	}

	const db = (workerBindings as { DB?: BookingDatabase } | undefined)?.DB;
	if (!db) {
		console.error("[workshop-interest] DB binding unavailable");
		return back("error=1");
	}

	try {
		const ref = await recordBookingRequest(db, {
			courseSlug: `workshop-${location.id}`,
			name,
			email,
			sessionType: "workshop-interest",
			notes: `City: ${location.city}${notes ? `\n${notes}` : ""}`,
		});
		return Response.redirect(
			`${origin}/booking/success?ref=${encodeURIComponent(ref)}&kind=workshop`,
			303,
		);
	} catch (error) {
		console.error("[workshop-interest] request failed", error);
		return back("error=1");
	}
};
