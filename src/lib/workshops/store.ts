import type { LearningDatabase } from "../learning/db";
import { ensureWorkshopSchema } from "./schema";
import type {
	BookingStatus,
	WorkshopBookingRow,
	WorkshopRow,
} from "./types";

const HOLD_MINUTES = 15;

/** SQLite's datetime() format, which is what expiry comparisons use. */
function sqliteTime(date: Date): string {
	return date.toISOString().slice(0, 19).replace("T", " ");
}

export function holdExpiry(now = Date.now()): string {
	return sqliteTime(new Date(now + HOLD_MINUTES * 60 * 1000));
}

export async function listPublishedWorkshops(
	db: LearningDatabase,
	options: { upcomingOnly?: boolean } = {},
): Promise<WorkshopRow[]> {
	await ensureWorkshopSchema(db);
	const where = options.upcomingOnly
		? "WHERE is_published = 1 AND starts_at >= strftime('%Y-%m-%dT%H:%M:%SZ','now')"
		: "WHERE is_published = 1";
	const { results } = await db
		.prepare(`SELECT * FROM workshops ${where} ORDER BY starts_at ASC`)
		.all<WorkshopRow>();
	return results;
}

export async function getWorkshopBySlug(
	db: LearningDatabase,
	slug: string,
): Promise<WorkshopRow | null> {
	await ensureWorkshopSchema(db);
	return db
		.prepare("SELECT * FROM workshops WHERE slug = ? AND is_published = 1 LIMIT 1")
		.bind(slug)
		.first<WorkshopRow>();
}

export async function getWorkshopById(
	db: LearningDatabase,
	id: string,
): Promise<WorkshopRow | null> {
	await ensureWorkshopSchema(db);
	return db
		.prepare("SELECT * FROM workshops WHERE id = ? LIMIT 1")
		.bind(id)
		.first<WorkshopRow>();
}

export async function getBooking(
	db: LearningDatabase,
	id: string,
): Promise<WorkshopBookingRow | null> {
	await ensureWorkshopSchema(db);
	return db
		.prepare("SELECT * FROM workshop_bookings WHERE id = ? LIMIT 1")
		.bind(id)
		.first<WorkshopBookingRow>();
}

export async function getBookingBySession(
	db: LearningDatabase,
	sessionId: string,
): Promise<WorkshopBookingRow | null> {
	await ensureWorkshopSchema(db);
	return db
		.prepare("SELECT * FROM workshop_bookings WHERE stripe_session_id = ? LIMIT 1")
		.bind(sessionId)
		.first<WorkshopBookingRow>();
}

/** Confirmed seats plus unexpired holds. */
export async function seatsTaken(
	db: LearningDatabase,
	workshopId: string,
): Promise<number> {
	const row = await db
		.prepare(
			`SELECT COALESCE(SUM(seats_booked), 0) AS taken
			FROM workshop_bookings
			WHERE workshop_id = ?
				AND (status = 'confirmed'
					OR (status = 'held' AND hold_expires_at > datetime('now')))`,
		)
		.bind(workshopId)
		.first<{ taken: number }>();
	return Number(row?.taken ?? 0);
}

export async function seatsRemaining(
	db: LearningDatabase,
	workshop: WorkshopRow,
): Promise<number> {
	return Math.max(0, workshop.capacity - (await seatsTaken(db, workshop.id)));
}

/** Mark lapsed holds as expired so attendance views and counts stay honest. */
export async function expireLapsedHolds(
	db: LearningDatabase,
	workshopId?: string,
): Promise<void> {
	await ensureWorkshopSchema(db);
	const query = workshopId
		? "UPDATE workshop_bookings SET status = 'expired' WHERE status = 'held' AND hold_expires_at <= datetime('now') AND workshop_id = ?"
		: "UPDATE workshop_bookings SET status = 'expired' WHERE status = 'held' AND hold_expires_at <= datetime('now')";
	await db
		.prepare(query)
		.bind(...(workshopId ? [workshopId] : []))
		.run();
}

export interface CreateBookingInput {
	workshop: WorkshopRow;
	name: string;
	email: string;
	seats: number;
	status: Extract<BookingStatus, "held" | "confirmed">;
	amount: number;
	accessibilityNotes?: string | null;
}

/**
 * One statement does the capacity check and the insert, so two simultaneous
 * requests cannot both take the last seat. Returns null when the session is
 * full.
 */
export async function createBooking(
	db: LearningDatabase,
	input: CreateBookingInput,
): Promise<WorkshopBookingRow | null> {
	await ensureWorkshopSchema(db);
	await expireLapsedHolds(db, input.workshop.id);

	const id = crypto.randomUUID();
	const expiresAt = input.status === "held" ? holdExpiry() : null;

	const result = await db
		.prepare(
			`INSERT INTO workshop_bookings
				(id, workshop_id, attendee_name, attendee_email, seats_booked, pricing_mode, amount_paid_gbp, status, hold_expires_at, accessibility_notes, checked_in)
			SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0
			WHERE (
				SELECT COALESCE(SUM(seats_booked), 0)
				FROM workshop_bookings
				WHERE workshop_id = ?
					AND (status = 'confirmed'
						OR (status = 'held' AND hold_expires_at > datetime('now')))
			) + ? <= (
				SELECT capacity FROM workshops WHERE id = ? AND is_published = 1
			)`,
		)
		.bind(
			id,
			input.workshop.id,
			input.name,
			input.email,
			input.seats,
			input.workshop.pricing_mode,
			input.amount,
			input.status,
			expiresAt,
			input.accessibilityNotes ?? null,
			input.workshop.id,
			input.seats,
			input.workshop.id,
		)
		.run();

	const changes = (result as { meta?: { changes?: number } } | null)?.meta
		?.changes;
	if (changes !== 1) return null;

	return getBooking(db, id);
}

export async function attachSession(
	db: LearningDatabase,
	bookingId: string,
	sessionId: string,
): Promise<void> {
	await db
		.prepare(
			"UPDATE workshop_bookings SET stripe_session_id = ? WHERE id = ?",
		)
		.bind(sessionId, bookingId)
		.run();
}

export async function confirmBooking(
	db: LearningDatabase,
	bookingId: string,
	session: {
		id?: string | null;
		payment_intent?: string | null;
		amount_total?: number | null;
	},
): Promise<boolean> {
	const result = await db
		.prepare(
			`UPDATE workshop_bookings SET
				status = 'confirmed',
				amount_paid_gbp = COALESCE(?, amount_paid_gbp),
				stripe_payment_intent_id = COALESCE(?, stripe_payment_intent_id),
				stripe_session_id = COALESCE(stripe_session_id, ?),
				hold_expires_at = NULL
			WHERE id = ? AND status IN ('held', 'confirmed')`,
		)
		.bind(
			session.amount_total ?? null,
			session.payment_intent ?? null,
			session.id ?? null,
			bookingId,
		)
		.run();

	const changes = (result as { meta?: { changes?: number } } | null)?.meta
		?.changes;
	return changes === 1;
}

export async function expireBooking(
	db: LearningDatabase,
	bookingId: string,
): Promise<void> {
	await db
		.prepare(
			"UPDATE workshop_bookings SET status = 'expired', hold_expires_at = NULL WHERE id = ? AND status = 'held'",
		)
		.bind(bookingId)
		.run();
}

export async function cancelBooking(
	db: LearningDatabase,
	bookingId: string,
): Promise<void> {
	await db
		.prepare("UPDATE workshop_bookings SET status = 'cancelled' WHERE id = ?")
		.bind(bookingId)
		.run();
}

/** Refunds release the seats by removing the confirmed status. */
export async function refundBookingByPaymentIntent(
	db: LearningDatabase,
	paymentIntent: string | null | undefined,
): Promise<number> {
	await ensureWorkshopSchema(db);
	if (!paymentIntent) return 0;

	const result = await db
		.prepare(
			"UPDATE workshop_bookings SET status = 'refunded' WHERE stripe_payment_intent_id = ?",
		)
		.bind(paymentIntent)
		.run();

	const changes = (result as { meta?: { changes?: number } } | null)?.meta
		?.changes;
	return typeof changes === "number" ? changes : 0;
}

export interface WorkshopAttendance {
	bookings: WorkshopBookingRow[];
	confirmedSeats: number;
	heldSeats: number;
	remainingSeats: number;
	revenuePence: number;
	checkedIn: number;
	expiredHolds: number;
}

export async function workshopAttendance(
	db: LearningDatabase,
	workshop: WorkshopRow,
): Promise<WorkshopAttendance> {
	await ensureWorkshopSchema(db);
	await expireLapsedHolds(db, workshop.id);

	const { results: bookings } = await db
		.prepare(
			`SELECT * FROM workshop_bookings
			WHERE workshop_id = ? AND status IN ('confirmed', 'held')
			ORDER BY created_at ASC`,
		)
		.bind(workshop.id)
		.all<WorkshopBookingRow>();

	const expired = await db
		.prepare(
			"SELECT COUNT(*) AS count FROM workshop_bookings WHERE workshop_id = ? AND status = 'expired'",
		)
		.bind(workshop.id)
		.first<{ count: number }>();

	const confirmed = bookings.filter((booking) => booking.status === "confirmed");
	const held = bookings.filter((booking) => booking.status === "held");
	const confirmedSeats = confirmed.reduce(
		(sum, booking) => sum + booking.seats_booked,
		0,
	);
	const heldSeats = held.reduce((sum, booking) => sum + booking.seats_booked, 0);

	return {
		bookings,
		confirmedSeats,
		heldSeats,
		remainingSeats: Math.max(0, workshop.capacity - confirmedSeats - heldSeats),
		revenuePence: confirmed.reduce(
			(sum, booking) => sum + booking.amount_paid_gbp,
			0,
		),
		checkedIn: confirmed.reduce(
			(sum, booking) => sum + (booking.checked_in ? booking.seats_booked : 0),
			0,
		),
		expiredHolds: Number(expired?.count ?? 0),
	};
}

export async function setCheckedIn(
	db: LearningDatabase,
	bookingId: string,
	checkedIn: boolean,
): Promise<void> {
	await ensureWorkshopSchema(db);
	await db
		.prepare(
			"UPDATE workshop_bookings SET checked_in = ? WHERE id = ? AND status = 'confirmed'",
		)
		.bind(checkedIn ? 1 : 0, bookingId)
		.run();
}

export { HOLD_MINUTES, sqliteTime };
