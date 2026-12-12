import type { LearningDatabase } from "./db";
import { ensureLearningSchema } from "./schema";
import type { CourseRow } from "./types";

export interface CourseReport {
	course: CourseRow;
	enrollments: {
		active: number;
		refunded: number;
		revoked: number;
		total: number;
	};
	revenue: {
		activePence: number;
		grossPence: number;
		currency: string;
	};
	learners: number;
	lessons: Array<{
		id: string;
		title: string;
		moduleId: string;
		moduleTitle: string;
		durationMinutes: number;
		completedCount: number;
	}>;
	modules: Array<{
		id: string;
		title: string;
		lessonCount: number;
		completedCount: number;
		completionRate: number;
	}>;
	recentWebhooks: Array<{ eventType: string; processedAt: string }>;
}

export async function courseReport(
	db: LearningDatabase,
	course: CourseRow,
): Promise<CourseReport> {
	await ensureLearningSchema(db);

	const [statusQuery, learnerRow, lessonQuery, webhookQuery] = await Promise.all([
		db
			.prepare(
				`SELECT status, COUNT(*) AS count, COALESCE(SUM(amount_paid_gbp), 0) AS amount
				FROM enrollments WHERE course_id = ? GROUP BY status`,
			)
			.bind(course.id)
			.all<{ status: string; count: number; amount: number }>(),
		db
			.prepare(
				"SELECT COUNT(DISTINCT user_id) AS learners FROM enrollments WHERE course_id = ? AND status = 'active'",
			)
			.bind(course.id)
			.first<{ learners: number }>(),
		db
			.prepare(
				`SELECT
					l.id,
					l.title,
					l.module_id,
					m.title AS module_title,
					l.duration_minutes,
					COALESCE(SUM(CASE WHEN p.completed = 1 THEN 1 ELSE 0 END), 0) AS completed_count
				FROM course_lessons l
				JOIN course_modules m ON m.id = l.module_id
				LEFT JOIN lesson_progress p
					ON p.lesson_id = l.id AND p.course_id = l.course_id AND p.completed = 1
				WHERE l.course_id = ?
				GROUP BY l.id
				ORDER BY m.sort_order ASC, l.sort_order ASC`,
			)
			.bind(course.id)
			.all<{
				id: string;
				title: string;
				module_id: string;
				module_title: string;
				duration_minutes: number;
				completed_count: number;
			}>(),
		db
			.prepare(
				"SELECT event_type, processed_at FROM webhook_events ORDER BY processed_at DESC LIMIT 10",
			)
			.all<{ event_type: string; processed_at: string }>(),
	]);

	const statusRows = statusQuery.results;
	const lessonRows = lessonQuery.results;
	const webhookRows = webhookQuery.results;

	const enrollments = { active: 0, refunded: 0, revoked: 0, total: 0 };
	let activePence = 0;
	let grossPence = 0;

	for (const row of statusRows) {
		const count = Number(row.count ?? 0);
		enrollments.total += count;
		grossPence += Number(row.amount ?? 0);
		if (row.status === "active") {
			enrollments.active = count;
			activePence = Number(row.amount ?? 0);
		}
		if (row.status === "refunded") enrollments.refunded = count;
		if (row.status === "revoked") enrollments.revoked = count;
	}

	const lessons = lessonRows.map((row) => ({
		id: row.id,
		title: row.title,
		moduleId: row.module_id,
		moduleTitle: row.module_title,
		durationMinutes: Number(row.duration_minutes ?? 0),
		completedCount: Number(row.completed_count ?? 0),
	}));

	const moduleMap = new Map<
		string,
		{ id: string; title: string; lessonCount: number; completedCount: number }
	>();
	for (const lesson of lessons) {
		const entry = moduleMap.get(lesson.moduleId) ?? {
			id: lesson.moduleId,
			title: lesson.moduleTitle,
			lessonCount: 0,
			completedCount: 0,
		};
		entry.lessonCount += 1;
		entry.completedCount += lesson.completedCount;
		moduleMap.set(lesson.moduleId, entry);
	}

	const learners = Number(learnerRow?.learners ?? 0);

	return {
		course,
		enrollments,
		revenue: { activePence, grossPence, currency: course.currency },
		learners,
		lessons,
		modules: [...moduleMap.values()].map((module) => ({
			...module,
			completionRate:
				learners > 0 && module.lessonCount > 0
					? Math.round(
							(module.completedCount / (learners * module.lessonCount)) * 100,
						)
					: 0,
		})),
		recentWebhooks: webhookRows.map((row) => ({
			eventType: row.event_type,
			processedAt: row.processed_at,
		})),
	};
}

export interface PlatformReport {
	courses: Array<{
		id: string;
		slug: string;
		title: string;
		activeEnrollments: number;
		revenuePence: number;
	}>;
	totals: { activeEnrollments: number; revenuePence: number };
	webhookStatus: { processed: number; latest: string | null };
}

export async function platformReport(
	db: LearningDatabase,
): Promise<PlatformReport> {
	await ensureLearningSchema(db);

	const [courseQuery, webhook] = await Promise.all([
		db
			.prepare(
				`SELECT
					c.id,
					c.slug,
					c.title,
					COALESCE(SUM(CASE WHEN e.status = 'active' THEN 1 ELSE 0 END), 0) AS active_enrollments,
					COALESCE(SUM(CASE WHEN e.status = 'active' THEN e.amount_paid_gbp ELSE 0 END), 0) AS revenue
				FROM courses c
				LEFT JOIN enrollments e ON e.course_id = c.id
				GROUP BY c.id
				ORDER BY c.created_at ASC`,
			)
			.all<{
				id: string;
				slug: string;
				title: string;
				active_enrollments: number;
				revenue: number;
			}>(),
		db
			.prepare(
				"SELECT COUNT(*) AS processed, MAX(processed_at) AS latest FROM webhook_events",
			)
			.first<{ processed: number; latest: string | null }>(),
	]);

	const courseRows = courseQuery.results;
	const courses = courseRows.map((row) => ({
		id: row.id,
		slug: row.slug,
		title: row.title,
		activeEnrollments: Number(row.active_enrollments ?? 0),
		revenuePence: Number(row.revenue ?? 0),
	}));

	return {
		courses,
		totals: {
			activeEnrollments: courses.reduce(
				(sum, course) => sum + course.activeEnrollments,
				0,
			),
			revenuePence: courses.reduce(
				(sum, course) => sum + course.revenuePence,
				0,
			),
		},
		webhookStatus: {
			processed: Number(webhook?.processed ?? 0),
			latest: webhook?.latest ?? null,
		},
	};
}
