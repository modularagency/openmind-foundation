export type LessonType = "reading" | "video" | "practice" | "quiz";
export type EnrollmentStatus = "active" | "refunded" | "revoked" | "cancelled";

export interface CourseRow {
	id: string;
	slug: string;
	title: string;
	subtitle: string | null;
	description: string | null;
	price_gbp: number;
	currency: string;
	is_published: number;
	created_at: string;
}

export interface ModuleRow {
	id: string;
	course_id: string;
	title: string;
	summary: string | null;
	sort_order: number;
}

export interface LessonRow {
	id: string;
	module_id: string;
	course_id: string;
	title: string;
	lesson_type: LessonType;
	duration_minutes: number;
	content_markdown: string;
	sort_order: number;
	is_preview: number;
}

export interface EnrollmentRow {
	id: string;
	user_id: string;
	course_id: string;
	stripe_session_id: string | null;
	stripe_payment_intent_id: string | null;
	amount_paid_gbp: number;
	status: EnrollmentStatus;
	enrolled_at: string;
}

export interface ProgressRow {
	id: string;
	user_id: string;
	lesson_id: string;
	course_id: string;
	completed: number;
	progress_percent: number;
	last_position_seconds: number;
	updated_at: string;
}

export interface OutlineLesson {
	id: string;
	title: string;
	type: LessonType;
	minutes: number;
	preview: boolean;
	completed: boolean;
}

export interface OutlineModule {
	id: string;
	title: string;
	summary: string | null;
	lessons: OutlineLesson[];
}

export interface CourseOutline {
	modules: OutlineModule[];
	lessonCount: number;
	totalMinutes: number;
	completedCount: number;
	percent: number;
	/** First unfinished lesson, or the first lesson for a fresh learner. */
	resumeLessonId: string | null;
}

export const LESSON_TYPE_LABELS: Record<LessonType, string> = {
	reading: "Reading",
	video: "Video",
	practice: "Practice",
	quiz: "Quiz",
};

/** Prices are stored in pence; 4900 renders as £49. */
export function formatPrice(pence: number, currency = "gbp"): string {
	const formatter = new Intl.NumberFormat("en-GB", {
		style: "currency",
		currency: currency.toUpperCase(),
		maximumFractionDigits: pence % 100 === 0 ? 0 : 2,
		minimumFractionDigits: pence % 100 === 0 ? 0 : 2,
	});

	return formatter.format(pence / 100);
}

export function formatMinutes(minutes: number): string {
	if (minutes < 60) return `${minutes} min`;
	const hours = Math.floor(minutes / 60);
	const rest = minutes % 60;
	return rest === 0 ? `${hours} hr` : `${hours} hr ${rest} min`;
}
