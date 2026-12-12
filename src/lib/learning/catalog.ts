import type { LearningDatabase } from "./db";
import { ensureLearningSchema } from "./schema";
import type {
	CourseOutline,
	CourseRow,
	LessonRow,
	ModuleRow,
	OutlineModule,
	ProgressRow,
} from "./types";

export async function getPublishedCourse(
	db: LearningDatabase,
	slug: string,
): Promise<CourseRow | null> {
	await ensureLearningSchema(db);
	return db
		.prepare(
			"SELECT * FROM courses WHERE slug = ? AND is_published = 1 LIMIT 1",
		)
		.bind(slug)
		.first<CourseRow>();
}

export async function getCourseById(
	db: LearningDatabase,
	id: string,
): Promise<CourseRow | null> {
	await ensureLearningSchema(db);
	return db
		.prepare("SELECT * FROM courses WHERE id = ? LIMIT 1")
		.bind(id)
		.first<CourseRow>();
}

export async function listPublishedCourses(
	db: LearningDatabase,
): Promise<CourseRow[]> {
	await ensureLearningSchema(db);
	const { results } = await db
		.prepare(
			"SELECT * FROM courses WHERE is_published = 1 ORDER BY created_at ASC",
		)
		.all<CourseRow>();
	return results;
}

export async function getCourseLessons(
	db: LearningDatabase,
	courseId: string,
): Promise<LessonRow[]> {
	const { results } = await db
		.prepare(
			"SELECT * FROM course_lessons WHERE course_id = ? ORDER BY module_id ASC, sort_order ASC",
		)
		.bind(courseId)
		.all<LessonRow>();
	return results;
}

export async function getLesson(
	db: LearningDatabase,
	courseId: string,
	lessonId: string,
): Promise<{ lesson: LessonRow; module: ModuleRow } | null> {
	const lesson = await db
		.prepare(
			"SELECT * FROM course_lessons WHERE course_id = ? AND id = ? LIMIT 1",
		)
		.bind(courseId, lessonId)
		.first<LessonRow>();
	if (!lesson) return null;

	const module = await db
		.prepare("SELECT * FROM course_modules WHERE id = ? LIMIT 1")
		.bind(lesson.module_id)
		.first<ModuleRow>();
	if (!module) return null;

	return { lesson, module };
}

/**
 * Modules, lessons and (optionally) one learner's completion, in the order the
 * player renders them.
 */
export async function getCourseOutline(
	db: LearningDatabase,
	courseId: string,
	userId?: string | null,
): Promise<CourseOutline> {
	await ensureLearningSchema(db);

	const [{ results: modules }, { results: lessons }] = await Promise.all([
		db
			.prepare(
				"SELECT * FROM course_modules WHERE course_id = ? ORDER BY sort_order ASC",
			)
			.bind(courseId)
			.all<ModuleRow>(),
		db
			.prepare(
				"SELECT id, module_id, title, lesson_type, duration_minutes, sort_order, is_preview FROM course_lessons WHERE course_id = ? ORDER BY sort_order ASC",
			)
			.bind(courseId)
			.all<Omit<LessonRow, "content_markdown" | "course_id">>(),
	]);

	const completed = new Set<string>();
	if (userId) {
		const { results } = await db
			.prepare(
				"SELECT lesson_id FROM lesson_progress WHERE user_id = ? AND course_id = ? AND completed = 1",
			)
			.bind(userId, courseId)
			.all<Pick<ProgressRow, "lesson_id">>();
		for (const row of results) completed.add(row.lesson_id);
	}

	const lessonsByModule = new Map<string, OutlineModule["lessons"]>();
	for (const lesson of lessons) {
		const list = lessonsByModule.get(lesson.module_id) ?? [];
		list.push({
			id: lesson.id,
			title: lesson.title,
			type: lesson.lesson_type,
			minutes: lesson.duration_minutes,
			preview: lesson.is_preview === 1,
			completed: completed.has(lesson.id),
		});
		lessonsByModule.set(lesson.module_id, list);
	}

	const outlineModules: OutlineModule[] = modules.map((module) => ({
		id: module.id,
		title: module.title,
		summary: module.summary,
		lessons: lessonsByModule.get(module.id) ?? [],
	}));

	const ordered = outlineModules.flatMap((module) => module.lessons);
	const lessonCount = ordered.length;
	const completedCount = ordered.filter((lesson) => lesson.completed).length;
	const totalMinutes = ordered.reduce(
		(sum, lesson) => sum + lesson.minutes,
		0,
	);
	const resume = ordered.find((lesson) => !lesson.completed) ?? ordered[0];

	return {
		modules: outlineModules,
		lessonCount,
		totalMinutes,
		completedCount,
		percent:
			lessonCount === 0
				? 0
				: Math.round((completedCount / lessonCount) * 100),
		resumeLessonId: resume?.id ?? null,
	};
}

/** The next lesson after `lessonId`, across module boundaries. */
export function neighbouringLessons(
	outline: CourseOutline,
	lessonId: string,
): { previous: string | null; next: string | null } {
	const ordered = outline.modules.flatMap((module) => module.lessons);
	const index = ordered.findIndex((lesson) => lesson.id === lessonId);
	if (index === -1) return { previous: null, next: null };
	return {
		previous: ordered[index - 1]?.id ?? null,
		next: ordered[index + 1]?.id ?? null,
	};
}
