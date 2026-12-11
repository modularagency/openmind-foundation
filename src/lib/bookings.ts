/** Minimal D1 surface used by the booking store, so it can be tested. */
export interface BookingDatabase {
	prepare(query: string): {
		bind(...values: unknown[]): { run(): Promise<unknown> };
		run(): Promise<unknown>;
	};
}

export interface CheckoutSessionSummary {
	id: string;
	amount_total?: number | null;
	currency?: string | null;
	customer_email?: string | null;
	customer_details?: { email?: string | null } | null;
	payment_status?: string | null;
	metadata?: { tier?: string | null } | null;
}

const CREATE_TABLE = `
CREATE TABLE IF NOT EXISTS bookings (
	id TEXT PRIMARY KEY,
	stripe_session_id TEXT NOT NULL UNIQUE,
	stripe_event_id TEXT,
	tier TEXT,
	amount_total INTEGER,
	currency TEXT,
	customer_email TEXT,
	payment_status TEXT,
	created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
)`;

/**
 * Idempotent: safe to run before every webhook write, even on a database that
 * has never seen the bookings migration.
 */
export async function ensureBookingsTable(
	db: BookingDatabase,
): Promise<void> {
	await db.prepare(CREATE_TABLE).run();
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
				(id, stripe_session_id, stripe_event_id, tier, amount_total, currency, customer_email, payment_status)
			VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
		)
		.bind(
			crypto.randomUUID(),
			session.id,
			eventId,
			session.metadata?.tier ?? null,
			session.amount_total ?? null,
			session.currency ?? null,
			session.customer_details?.email ?? session.customer_email ?? null,
			session.payment_status ?? null,
		)
		.run();
}
