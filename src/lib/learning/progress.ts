import type { LearningDatabase } from "./db";
import type { ProgressRow } from "./types";

export interface ProgressInput {
	userId: string;
	courseId: string;
	lessonId: string;
}

/** Mark a lesson done or undone. Progress percent follows the tick. */
export async function setLessonCompleted(
	db: LearningDatabase,
	input: ProgressInput & { completed: boolean },
): Promise<void> {
	const percent = input.completed ? 100 : 0;
	await db
		.prepare(
			`INSERT INTO lesson_progress
				(id, user_id, lesson_id, course_id, completed, progress_percent, last_position_seconds, updated_at)
			VALUES (?, ?, ?, ?, ?, ?, 0, CURRENT_TIMESTAMP)
			ON CONFLICT (user_id, lesson_id) DO UPDATE SET
				completed = excluded.completed,
				progress_percent = excluded.progress_percent,
				updated_at = CURRENT_TIMESTAMP`,
		)
		.bind(
			crypto.randomUUID(),
			input.userId,
			input.lessonId,
			input.courseId,
			input.completed ? 1 : 0,
			percent,
		)
		.run();
}

/** Store a playback position for video lessons without changing completion. */
export async function saveLessonPosition(
	db: LearningDatabase,
	input: ProgressInput & { seconds: number },
): Promise<void> {
	const seconds = Math.max(0, Math.round(input.seconds));
	await db
		.prepare(
			`INSERT INTO lesson_progress
				(id, user_id, lesson_id, course_id, completed, progress_percent, last_position_seconds, updated_at)
			VALUES (?, ?, ?, ?, 0, 0, ?, CURRENT_TIMESTAMP)
			ON CONFLICT (user_id, lesson_id) DO UPDATE SET
				last_position_seconds = excluded.last_position_seconds,
				updated_at = CURRENT_TIMESTAMP`,
		)
		.bind(
			crypto.randomUUID(),
			input.userId,
			input.lessonId,
			input.courseId,
			seconds,
		)
		.run();
}

export async function getProgressForCourse(
	db: LearningDatabase,
	userId: string,
	courseId: string,
): Promise<Map<string, ProgressRow>> {
	const { results } = await db
		.prepare(
			"SELECT * FROM lesson_progress WHERE user_id = ? AND course_id = ?",
		)
		.bind(userId, courseId)
		.all<ProgressRow>();

	return new Map(results.map((row) => [row.lesson_id, row]));
}

export async function getLessonProgress(
	db: LearningDatabase,
	userId: string,
	lessonId: string,
): Promise<ProgressRow | null> {
	return db
		.prepare(
			"SELECT * FROM lesson_progress WHERE user_id = ? AND lesson_id = ? LIMIT 1",
		)
		.bind(userId, lessonId)
		.first<ProgressRow>();
}
