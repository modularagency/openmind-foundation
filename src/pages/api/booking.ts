import type { APIRoute } from "astro";
import { recordBookingRequest, type BookingDatabase } from "../../lib/bookings";
import { loadCourses } from "../../lib/content";
import { publicOrigin } from "../../lib/site";
import { workerBindings } from "../../lib/worker-env";

export const prerender = false;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SESSION_TYPES = new Set(["online", "in-person", "self-paced"]);

export const POST: APIRoute = async ({ request }) => {
	const origin = publicOrigin(
		new URL(request.url).origin,
		import.meta.env.DEV,
	);
	const back = (query: string) =>
		Response.redirect(`${origin}/book?${query}`, 303);

	let form: FormData;
	try {
		form = await request.formData();
	} catch {
		return back("error=1");
	}

	const courseSlug = String(form.get("course") ?? "").trim();
	const name = String(form.get("name") ?? "").trim().slice(0, 120);
	const email = String(form.get("email") ?? "").trim().slice(0, 200);
	const sessionType = String(form.get("session_type") ?? "").trim();
	const preferredDate = String(form.get("preferred_date") ?? "")
		.trim()
		.slice(0, 20);
	const preferredTime = String(form.get("preferred_time") ?? "")
		.trim()
		.slice(0, 40);
	const notes = String(form.get("notes") ?? "").trim().slice(0, 1000);

	if (!courseSlug || !name || !EMAIL.test(email) || !SESSION_TYPES.has(sessionType)) {
		return back("error=1");
	}

	const courses = await loadCourses();
	if (!courses.some((course) => course.slug === courseSlug)) {
		return back("error=1");
	}

	const db = (workerBindings as { DB?: BookingDatabase } | undefined)?.DB;
	if (!db) {
		console.error("[bookings] DB binding unavailable");
		return back("error=1");
	}

	try {
		const ref = await recordBookingRequest(db, {
			courseSlug,
			name,
			email,
			sessionType,
			preferredDate: preferredDate || undefined,
			preferredTime: preferredTime || undefined,
			notes: notes || undefined,
		});

		return Response.redirect(
			`${origin}/booking/success?ref=${encodeURIComponent(ref)}`,
			303,
		);
	} catch (error) {
		console.error("[bookings] request failed", error);
		return back("error=1");
	}
};
