export type HubStatus = "active" | "upcoming";

export interface TeachingLocationRow {
	id: string;
	slug: string;
	city: string;
	area: string | null;
	country: string;
	region_group: string;
	venue_name: string | null;
	venue_address: string | null;
	status: HubStatus;
	availability: string | null;
	languages: string | null;
	specialties: string | null;
	summary: string | null;
	sort_order: number;
	created_at: string;
}

export interface EducatorRow {
	id: string;
	location_id: string;
	name: string;
	role: string;
	focus: string | null;
	email: string;
	languages: string | null;
	specialties: string | null;
	availability: string | null;
	sort_order: number;
	created_at: string;
}

export interface DirectoryLocation extends TeachingLocationRow {
	educators: EducatorRow[];
}

export interface Directory {
	locations: DirectoryLocation[];
	educators: Array<EducatorRow & { location: TeachingLocationRow }>;
}

export const REGION_ORDER = [
	"UK",
	"Ireland",
	"North America",
	"Asia-Pacific",
] as const;

export function statusLabel(status: HubStatus): string {
	return status === "active" ? "Active hub" : "Opening soon";
}

export function listText(value: string | null): string[] {
	if (!value) return [];
	return value
		.split(",")
		.map((item) => item.trim())
		.filter(Boolean);
}
