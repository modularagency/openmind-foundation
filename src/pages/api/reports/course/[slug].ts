import type { APIRoute } from "astro";
import { getPublishedCourse } from "../../../../lib/learning/catalog";
import { courseReport } from "../../../../lib/learning/reporting";
import { learningDb } from "../../../../lib/learning/schema";
import { tokensMatch } from "../../../../lib/learning/session";
import { mergeEnv } from "../../../../lib/payments";
import { workerBindings } from "../../../../lib/worker-env";

export const prerender = false;

const json = (body: unknown, status = 200) =>
	new Response(JSON.stringify(body), {
		status,
		headers: {
			"Content-Type": "application/json",
			"Cache-Control": "no-store",
		},
	});

/** Instructor/admin reporting for one course. Token protected. */
export const GET: APIRoute = async ({ params, request, url }) => {
	const env = mergeEnv(workerBindings);
	const expected = env.ADMIN_REPORT_TOKEN;

	if (!expected) return json({ error: "reporting token not configured" }, 503);

	const header = request.headers.get("authorization") ?? "";
	const bearer = header.toLowerCase().startsWith("bearer ")
		? header.slice(7).trim()
		: null;
	const token = bearer ?? url.searchParams.get("token");

	if (!tokensMatch(token, expected)) return json({ error: "unauthorised" }, 401);

	const db = learningDb();
	if (!db) return json({ error: "database unavailable" }, 500);

	const slug = params.slug ?? "";
	const course = await getPublishedCourse(db, slug);
	if (!course) return json({ error: "course not found" }, 404);

	const report = await courseReport(db, course);
	return json({ generatedAt: new Date().toISOString(), report });
};
