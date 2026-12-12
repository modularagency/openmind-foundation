-- Paid course plumbing for Open Mind Foundation.
-- Prices are stored in pence (GBP minor units): 4900 = £49.00.
-- The same statements are executed on first use by src/lib/learning/schema.ts,
-- so this file is the single source of truth for both D1 migrations and the
-- runtime guard.

CREATE TABLE IF NOT EXISTS courses (
	id TEXT PRIMARY KEY,
	slug TEXT NOT NULL UNIQUE,
	title TEXT NOT NULL,
	subtitle TEXT,
	description TEXT,
	price_gbp INTEGER NOT NULL DEFAULT 0,
	currency TEXT NOT NULL DEFAULT 'gbp',
	is_published INTEGER NOT NULL DEFAULT 0,
	created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS course_modules (
	id TEXT PRIMARY KEY,
	course_id TEXT NOT NULL,
	title TEXT NOT NULL,
	summary TEXT,
	sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS course_lessons (
	id TEXT PRIMARY KEY,
	module_id TEXT NOT NULL,
	course_id TEXT NOT NULL,
	title TEXT NOT NULL,
	lesson_type TEXT NOT NULL DEFAULT 'reading',
	duration_minutes INTEGER NOT NULL DEFAULT 10,
	content_markdown TEXT NOT NULL DEFAULT '',
	sort_order INTEGER NOT NULL DEFAULT 0,
	is_preview INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS enrollments (
	id TEXT PRIMARY KEY,
	user_id TEXT NOT NULL,
	course_id TEXT NOT NULL,
	stripe_session_id TEXT UNIQUE,
	stripe_payment_intent_id TEXT,
	amount_paid_gbp INTEGER NOT NULL DEFAULT 0,
	status TEXT NOT NULL DEFAULT 'active',
	enrolled_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS lesson_progress (
	id TEXT PRIMARY KEY,
	user_id TEXT NOT NULL,
	lesson_id TEXT NOT NULL,
	course_id TEXT NOT NULL,
	completed INTEGER NOT NULL DEFAULT 0,
	progress_percent INTEGER NOT NULL DEFAULT 0,
	last_position_seconds INTEGER NOT NULL DEFAULT 0,
	updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
	UNIQUE (user_id, lesson_id)
);

CREATE TABLE IF NOT EXISTS webhook_events (
	id TEXT PRIMARY KEY,
	stripe_event_id TEXT NOT NULL UNIQUE,
	event_type TEXT NOT NULL,
	processed_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_course_modules_course
	ON course_modules (course_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_course_lessons_module
	ON course_lessons (course_id, module_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_enrollments_user
	ON enrollments (user_id, course_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_payment_intent
	ON enrollments (stripe_payment_intent_id);
CREATE INDEX IF NOT EXISTS idx_lesson_progress_user
	ON lesson_progress (user_id, course_id);
