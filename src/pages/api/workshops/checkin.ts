import type { APIRoute } from "astro";
import { getWorkshopBySlug, setCheckedIn } from "../../../lib/workshops/store";
import { workshopDb } from "../../../lib/workshops/schema";
import { tokensMatch } from "../../../lib/learning/session";
import { mergeEnv } from "../../../lib/payments";
import { workerBindings } from "../../../lib/worker-env";
import { publicOrigin } from "../../../lib/site";

export const prerender = false;

/** Organizer check-in toggle. Token protected, same token as reporting. */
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

	const token = String(form?.get("token") ?? "");
	const slug = String(form?.get("workshop_slug") ?? "").trim();
	const bookingId = String(form?.get("booking_id") ?? "").trim();
	const checked = form?.get("checked") === "1";

	const back = (query: string) =>
		Response.redirect(
			`${origin}/workshops/${encodeURIComponent(slug)}/attendance?${query}`,
			303,
		);

	const env = mergeEnv(workerBindings);
	if (!tokensMatch(token, env.ADMIN_REPORT_TOKEN)) {
		return new Response("Not found", { status: 404 });
	}

	const db = workshopDb();
	if (!db || !slug || !bookingId) return back("error=missing");

	const workshop = await getWorkshopBySlug(db, slug);
	if (!workshop) return back("error=missing");

	try {
		await setCheckedIn(db, bookingId, checked);
		return back("saved=1");
	} catch (error) {
		console.error("[workshops] check-in failed", error);
		return back("error=store");
	}
};
