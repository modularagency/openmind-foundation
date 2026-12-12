-- In-person workshops and meetups, alongside the online course tables.
-- Money is pence: 6500 = £65.00, 500 = £5.00.

CREATE TABLE IF NOT EXISTS workshops (
	id TEXT PRIMARY KEY,
	slug TEXT NOT NULL UNIQUE,
	title TEXT NOT NULL,
	summary TEXT,
	description TEXT,
	venue_name TEXT,
	venue_address TEXT,
	city TEXT,
	starts_at TEXT NOT NULL,
	ends_at TEXT NOT NULL,
	capacity INTEGER NOT NULL DEFAULT 0,
	pricing_mode TEXT NOT NULL DEFAULT 'fixed',
	price_gbp INTEGER NOT NULL DEFAULT 0,
	min_contribution_gbp INTEGER,
	suggested_contribution_gbp INTEGER,
	is_published INTEGER NOT NULL DEFAULT 1,
	created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS workshop_bookings (
	id TEXT PRIMARY KEY,
	workshop_id TEXT NOT NULL,
	attendee_name TEXT NOT NULL,
	attendee_email TEXT NOT NULL,
	seats_booked INTEGER NOT NULL DEFAULT 1,
	pricing_mode TEXT NOT NULL,
	amount_paid_gbp INTEGER NOT NULL DEFAULT 0,
	status TEXT NOT NULL DEFAULT 'held',
	hold_expires_at TEXT,
	stripe_session_id TEXT UNIQUE,
	stripe_payment_intent_id TEXT,
	accessibility_notes TEXT,
	checked_in INTEGER NOT NULL DEFAULT 0,
	created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_workshops_start
	ON workshops (is_published, starts_at);
CREATE INDEX IF NOT EXISTS idx_workshop_bookings_workshop
	ON workshop_bookings (workshop_id, status);
CREATE INDEX IF NOT EXISTS idx_workshop_bookings_session
	ON workshop_bookings (stripe_session_id);
CREATE INDEX IF NOT EXISTS idx_workshop_bookings_payment_intent
	ON workshop_bookings (stripe_payment_intent_id);
