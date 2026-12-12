/** Minimal D1 surface used by the booking store, so it can be tested. */
export interface BookingDatabase {
	prepare(query: string): {
		bind(...values: unknown[]): { run(): Promise<unknown> };
		run(): Promise<unknown>;
	};
}

export interface CheckoutSessionSummary {
	id: string;
	payment_intent?: string | { id?: string } | null;
	amount_total?: number | null;
	currency?: string | null;
	customer_email?: string | null;
	customer_details?: { email?: string | null } | null;
	payment_status?: string | null;
	metadata?: { tier?: string | null; course?: string | null } | null;
}

export interface BookingRequestInput {
	courseSlug: string;
	name: string;
	email: string;
	sessionType: string;
	preferredDate?: string;
	preferredTime?: string;
	notes?: string;
}

const CREATE_TABLE = `
CREATE TABLE IF NOT EXISTS bookings (
	id TEXT PRIMARY KEY,
	reference TEXT UNIQUE,
	kind TEXT NOT NULL DEFAULT 'payment',
	stripe_session_id TEXT UNIQUE,
	stripe_event_id TEXT,
	course_slug TEXT,
	name TEXT,
	email TEXT,
	session_type TEXT,
	preferred_date TEXT,
	preferred_time TEXT,
	notes TEXT,
	tier TEXT,
	amount_total INTEGER,
	currency TEXT,
	customer_email TEXT,
	payment_status TEXT,
	created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
)`;

const ADDED_COLUMNS = [
	"ALTER TABLE bookings ADD COLUMN reference TEXT",
	"ALTER TABLE bookings ADD COLUMN kind TEXT NOT NULL DEFAULT 'payment'",
	"ALTER TABLE bookings ADD COLUMN course_slug TEXT",
	"ALTER TABLE bookings ADD COLUMN name TEXT",
	"ALTER TABLE bookings ADD COLUMN email TEXT",
	"ALTER TABLE bookings ADD COLUMN session_type TEXT",
	"ALTER TABLE bookings ADD COLUMN preferred_date TEXT",
	"ALTER TABLE bookings ADD COLUMN preferred_time TEXT",
	"ALTER TABLE bookings ADD COLUMN notes TEXT",
];

const reference = () =>
	`OMF-${crypto.randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase()}`;

/**
 * Idempotent: safe to run before every webhook or booking write, including on
 * a database that has never seen the bookings table.
 */
export async function ensureBookingsTable(
	db: BookingDatabase,
): Promise<void> {
	await db.prepare(CREATE_TABLE).run();

	for (const statement of ADDED_COLUMNS) {
		try {
			await db.prepare(statement).run();
		} catch (error) {
			const message = error instanceof Error ? error.message : String(error);
			if (!/duplicate column/i.test(message)) throw error;
		}
	}
}

export async function recordBooking(
	db: BookingDatabase,
	session: CheckoutSessionSummary,
	eventId: string | null,
): Promise<void> {
	await ensureBookingsTable(db);

	await db
		.prepare(
			`INSERT OR IGNORE INTO bookings
				(id, reference, kind, stripe_session_id, stripe_event_id, course_slug, tier, amount_total, currency, customer_email, payment_status)
			VALUES (?, ?, 'payment', ?, ?, ?, ?, ?, ?, ?, ?)`,
		)
		.bind(
			crypto.randomUUID(),
			reference(),
			session.id,
			eventId,
			session.metadata?.course ?? null,
			session.metadata?.tier ?? null,
			session.amount_total ?? null,
			session.currency ?? null,
			session.customer_details?.email ?? session.customer_email ?? null,
			session.payment_status ?? null,
		)
		.run();
}

export async function recordBookingRequest(
	db: BookingDatabase,
	input: BookingRequestInput,
): Promise<string> {
	await ensureBookingsTable(db);

	const ref = reference();
	await db
		.prepare(
			`INSERT INTO bookings
				(id, reference, kind, stripe_session_id, course_slug, name, email, session_type, preferred_date, preferred_time, notes)
			VALUES (?, ?, 'request', ?, ?, ?, ?, ?, ?, ?, ?)`,
		)
		.bind(
			crypto.randomUUID(),
			ref,
			`request-${ref}`,
			input.courseSlug,
			input.name,
			input.email,
			input.sessionType,
			input.preferredDate ?? null,
			input.preferredTime ?? null,
			input.notes ?? null,
		)
		.run();

	return ref;
}
