import type { APIRoute } from "astro";
import { getLesson } from "../../../lib/learning/catalog";
import { findActiveEnrollment } from "../../../lib/learning/enrollment";
import {
	saveLessonPosition,
	setLessonCompleted,
} from "../../../lib/learning/progress";
import { learningDb } from "../../../lib/learning/schema";
import { readLearnerEmail } from "../../../lib/learning/session";
import { mergeEnv } from "../../../lib/payments";
import { workerBindings } from "../../../lib/worker-env";
import { publicOrigin } from "../../../lib/site";

export const prerender = false;

/** Progress writes: tick a lesson, untick it, or save a playback position. */
export const POST: APIRoute = async ({ request, cookies }) => {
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
	const lessonId = String(form?.get("lesson_id") ?? "").trim();
	const lessonParam = lessonId ? `&lesson=${encodeURIComponent(lessonId)}` : "";
	const back = (query: string) =>
		Response.redirect(
			`${origin}/courses/${encodeURIComponent(slug)}/learn?${query}${lessonParam}`,
			303,
		);

	if (!slug || !lessonId) return back("error=missing");

	const env = mergeEnv(workerBindings);
	const email = await readLearnerEmail(cookies, env.LEARNING_SESSION_SECRET);
	if (!email) return back("error=signin");

	const db = learningDb();
	if (!db) return back("error=unavailable");

	const courseId = String(form?.get("course_id") ?? "").trim();
	if (!courseId) return back("error=missing");

	const enrollment = await findActiveEnrollment(db, email, courseId);
	if (!enrollment) return back("error=enrolment");

	const lesson = await getLesson(db, courseId, lessonId);
	if (!lesson) return back("error=missing");

	try {
		if (form?.get("position") != null) {
			await saveLessonPosition(db, {
				userId: email,
				courseId,
				lessonId,
				seconds: Number(form?.get("position") ?? 0),
			});
			return back("saved=1");
		}

		await setLessonCompleted(db, {
			userId: email,
			courseId,
			lessonId,
			completed: form?.get("completed") === "1",
		});

		return back("saved=1");
	} catch (error) {
		console.error("[learning] progress write failed", error);
		return back("error=store");
	}
};
