-- Global teaching hubs and the educators who work from them.
-- status: active or upcoming. region_group drives the filter pills.

CREATE TABLE IF NOT EXISTS teaching_locations (
	id TEXT PRIMARY KEY,
	slug TEXT NOT NULL UNIQUE,
	city TEXT NOT NULL,
	area TEXT,
	country TEXT NOT NULL,
	region_group TEXT NOT NULL,
	venue_name TEXT,
	venue_address TEXT,
	status TEXT NOT NULL DEFAULT 'active',
	availability TEXT,
	languages TEXT,
	specialties TEXT,
	summary TEXT,
	sort_order INTEGER NOT NULL DEFAULT 0,
	created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS educators (
	id TEXT PRIMARY KEY,
	location_id TEXT NOT NULL,
	name TEXT NOT NULL,
	role TEXT NOT NULL,
	focus TEXT,
	email TEXT NOT NULL,
	languages TEXT,
	specialties TEXT,
	availability TEXT,
	sort_order INTEGER NOT NULL DEFAULT 0,
	created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS contact_enquiries (
	id TEXT PRIMARY KEY,
	name TEXT NOT NULL,
	email TEXT NOT NULL,
	topic TEXT NOT NULL,
	subject_type TEXT NOT NULL DEFAULT 'team',
	subject_id TEXT,
	subject_label TEXT,
	message TEXT NOT NULL,
	created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_locations_region
	ON teaching_locations (region_group, sort_order);
CREATE INDEX IF NOT EXISTS idx_educators_location
	ON educators (location_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_contact_enquiries_created
	ON contact_enquiries (created_at);
