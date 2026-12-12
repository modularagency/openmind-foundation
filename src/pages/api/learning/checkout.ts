import type { APIRoute } from "astro";
import { getPublishedCourse } from "../../../lib/learning/catalog";
import { learningDb } from "../../../lib/learning/schema";
import { createCourseCheckoutSession } from "../../../lib/learning/stripe";
import { mergeEnv } from "../../../lib/payments";
import { workerBindings } from "../../../lib/worker-env";
import { publicOrigin } from "../../../lib/site";

export const prerender = false;

/**
 * Starts a paid course purchase. The form only carries a slug: price, currency
 * and title are read from D1 on the server.
 */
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

	const slug = String(form?.get("course_slug") ?? "").trim();
	const back = (query: string) =>
		Response.redirect(
			`${origin}/courses/${encodeURIComponent(slug)}?${query}`,
			303,
		);

	if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
		return Response.redirect(`${origin}/courses?error=missing`, 303);
	}

	const db = learningDb();
	if (!db) return back("error=unavailable");

	const course = await getPublishedCourse(db, slug);
	if (!course || course.price_gbp <= 0) return back("error=unavailable");

	const env = mergeEnv(workerBindings);
	if (!env.STRIPE_SECRET_KEY) {
		console.warn("[learning] STRIPE_SECRET_KEY is not set");
		return back("error=config");
	}

	try {
		const url = await createCourseCheckoutSession({
			course,
			origin,
			secretKey: env.STRIPE_SECRET_KEY,
		});
		return Response.redirect(url, 303);
	} catch (error) {
		console.error("[learning] checkout session failed", error);
		return back("error=stripe");
	}
};
