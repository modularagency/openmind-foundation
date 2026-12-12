import type { LearningDatabase } from "./db";
import { ensureLearningSchema } from "./schema";
import type { CourseRow, EnrollmentRow } from "./types";

export interface CheckoutSessionSummary {
	id: string;
	payment_intent?: string | null;
	amount_total?: number | null;
	currency?: string | null;
	customer_email?: string | null;
	customer_details?: { email?: string | null } | null;
	payment_status?: string | null;
	metadata?: {
		course_id?: string | null;
		course_slug?: string | null;
		email?: string | null;
	} | null;
}

export interface EnrolledCourse {
	enrollment: EnrollmentRow;
	course: CourseRow;
}

/** Learner identity is the email Stripe collected, lowercased. */
export function normalizeEmail(value: string | null | undefined): string | null {
	if (!value) return null;
	const email = value.trim().toLowerCase();
	return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null;
}

export function sessionEmail(session: CheckoutSessionSummary): string | null {
	return normalizeEmail(
		session.customer_details?.email ??
			session.customer_email ??
			session.metadata?.email,
	);
}

export async function findActiveEnrollment(
	db: LearningDatabase,
	userId: string,
	courseId: string,
): Promise<EnrollmentRow | null> {
	await ensureLearningSchema(db);
	return db
		.prepare(
			"SELECT * FROM enrollments WHERE user_id = ? AND course_id = ? AND status = 'active' ORDER BY enrolled_at DESC LIMIT 1",
		)
		.bind(userId, courseId)
		.first<EnrollmentRow>();
}

export async function findEnrollmentBySession(
	db: LearningDatabase,
	sessionId: string,
): Promise<EnrollmentRow | null> {
	await ensureLearningSchema(db);
	return db
		.prepare("SELECT * FROM enrollments WHERE stripe_session_id = ? LIMIT 1")
		.bind(sessionId)
		.first<EnrollmentRow>();
}

/**
 * Create or reactivate the enrollment behind a completed Checkout Session.
 * Keyed on the session id, so webhook retries and a success-page claim cannot
 * create duplicates.
 */
export async function activateEnrollment(
	db: LearningDatabase,
	session: CheckoutSessionSummary,
	courseId: string,
): Promise<EnrollmentRow | null> {
	await ensureLearningSchema(db);

	const userId = sessionEmail(session);
	if (!userId) return null;

	await db
		.prepare(
			`INSERT INTO enrollments
				(id, user_id, course_id, stripe_session_id, stripe_payment_intent_id, amount_paid_gbp, status, enrolled_at)
			VALUES (?, ?, ?, ?, ?, ?, 'active', CURRENT_TIMESTAMP)
			ON CONFLICT (stripe_session_id) DO UPDATE SET
				user_id = excluded.user_id,
				stripe_payment_intent_id = excluded.stripe_payment_intent_id,
				amount_paid_gbp = excluded.amount_paid_gbp,
				status = 'active'`,
		)
		.bind(
			crypto.randomUUID(),
			userId,
			courseId,
			session.id,
			session.payment_intent ?? null,
			session.amount_total ?? 0,
		)
		.run();

	return findEnrollmentBySession(db, session.id);
}

/** Refunds and disputes take access away without deleting the record. */
export async function revokeEnrollmentByPaymentIntent(
	db: LearningDatabase,
	paymentIntent: string | null | undefined,
	status: "refunded" | "revoked" = "refunded",
): Promise<number> {
	await ensureLearningSchema(db);
	if (!paymentIntent) return 0;

	const result = await db
		.prepare(
			"UPDATE enrollments SET status = ? WHERE stripe_payment_intent_id = ?",
		)
		.bind(status, paymentIntent)
		.run();

	const changes = (result as { meta?: { changes?: number } } | null)?.meta
		?.changes;
	return typeof changes === "number" ? changes : 0;
}

/** Every course this learner owns, newest first. */
export async function listEnrolledCourses(
	db: LearningDatabase,
	userId: string,
): Promise<EnrolledCourse[]> {
	await ensureLearningSchema(db);

	const { results } = await db
		.prepare(
			`SELECT
				e.id AS enrollment_id,
				e.user_id,
				e.course_id,
				e.stripe_session_id,
				e.stripe_payment_intent_id,
				e.amount_paid_gbp,
				e.status,
				e.enrolled_at,
				c.id AS c_id,
				c.slug AS c_slug,
				c.title AS c_title,
				c.subtitle AS c_subtitle,
				c.description AS c_description,
				c.price_gbp AS c_price_gbp,
				c.currency AS c_currency,
				c.is_published AS c_is_published,
				c.created_at AS c_created_at
			FROM enrollments e
			JOIN courses c ON c.id = e.course_id
			WHERE e.user_id = ?
			ORDER BY e.enrolled_at DESC`,
		)
		.bind(userId)
		.all<Record<string, unknown>>();

	return results.map((row) => ({
		enrollment: {
			id: String(row.enrollment_id),
			user_id: String(row.user_id),
			course_id: String(row.course_id),
			stripe_session_id: (row.stripe_session_id as string | null) ?? null,
			stripe_payment_intent_id:
				(row.stripe_payment_intent_id as string | null) ?? null,
			amount_paid_gbp: Number(row.amount_paid_gbp ?? 0),
			status: row.status as EnrollmentRow["status"],
			enrolled_at: String(row.enrolled_at),
		},
		course: {
			id: String(row.c_id),
			slug: String(row.c_slug),
			title: String(row.c_title),
			subtitle: (row.c_subtitle as string | null) ?? null,
			description: (row.c_description as string | null) ?? null,
			price_gbp: Number(row.c_price_gbp ?? 0),
			currency: String(row.c_currency ?? "gbp"),
			is_published: Number(row.c_is_published ?? 0),
			created_at: String(row.c_created_at),
		},
	}));
}

export interface WebhookRecordInput {
	eventId: string;
	eventType: string;
}

/**
 * Idempotency claim. Returns true when this event id is new. A failed handler
 * releases the claim so Stripe can retry.
 */
export async function claimWebhookEvent(
	db: LearningDatabase,
	input: WebhookRecordInput,
): Promise<boolean> {
	await ensureLearningSchema(db);

	const result = await db
		.prepare(
			"INSERT OR IGNORE INTO webhook_events (id, stripe_event_id, event_type) VALUES (?, ?, ?)",
		)
		.bind(crypto.randomUUID(), input.eventId, input.eventType)
		.run();

	const changes = (result as { meta?: { changes?: number } } | null)?.meta
		?.changes;
	return changes === 1;
}

export async function releaseWebhookEvent(
	db: LearningDatabase,
	eventId: string,
): Promise<void> {
	await db
		.prepare("DELETE FROM webhook_events WHERE stripe_event_id = ?")
		.bind(eventId)
		.run();
}
