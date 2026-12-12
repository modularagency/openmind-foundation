import type { LearningDatabase } from "../learning/db";
import { ensureContactSchema } from "./schema";
import type {
	Directory,
	EducatorRow,
	TeachingLocationRow,
} from "./types";

export async function loadDirectory(
	db: LearningDatabase,
): Promise<Directory> {
	await ensureContactSchema(db);

	const [{ results: locations }, { results: educators }] = await Promise.all([
		db
			.prepare(
				"SELECT * FROM teaching_locations ORDER BY sort_order ASC, city ASC",
			)
			.all<TeachingLocationRow>(),
		db
			.prepare("SELECT * FROM educators ORDER BY sort_order ASC, name ASC")
			.all<EducatorRow>(),
	]);

	const byLocation = new Map<string, EducatorRow[]>();
	for (const educator of educators) {
		const list = byLocation.get(educator.location_id) ?? [];
		list.push(educator);
		byLocation.set(educator.location_id, list);
	}

	return {
		locations: locations.map((location) => ({
			...location,
			educators: byLocation.get(location.id) ?? [],
		})),
		educators: educators.flatMap((educator) => {
			const location = locations.find(
				(item) => item.id === educator.location_id,
			);
			return location ? [{ ...educator, location }] : [];
		}),
	};
}

export async function educatorByEmail(
	db: LearningDatabase,
	email: string,
): Promise<EducatorRow | null> {
	return db
		.prepare("SELECT * FROM educators WHERE lower(email) = ? LIMIT 1")
		.bind(email.toLowerCase())
		.first<EducatorRow>();
}

export async function educatorById(
	db: LearningDatabase,
	id: string,
): Promise<EducatorRow | null> {
	return db
		.prepare("SELECT * FROM educators WHERE id = ? LIMIT 1")
		.bind(id)
		.first<EducatorRow>();
}

export async function locationById(
	db: LearningDatabase,
	id: string,
): Promise<TeachingLocationRow | null> {
	return db
		.prepare("SELECT * FROM teaching_locations WHERE id = ? LIMIT 1")
		.bind(id)
		.first<TeachingLocationRow>();
}

export interface EnquiryInput {
	name: string;
	email: string;
	topic: string;
	subjectType: "team" | "educator" | "location";
	subjectId: string | null;
	subjectLabel: string | null;
	message: string;
}

export async function recordEnquiry(
	db: LearningDatabase,
	input: EnquiryInput,
): Promise<string> {
	await ensureContactSchema(db);
	const id = crypto.randomUUID();

	await db
		.prepare(
			`INSERT INTO contact_enquiries
				(id, name, email, topic, subject_type, subject_id, subject_label, message)
			VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
		)
		.bind(
			id,
			input.name,
			input.email,
			input.topic,
			input.subjectType,
			input.subjectId,
			input.subjectLabel,
			input.message,
		)
		.run();

	return id;
}
