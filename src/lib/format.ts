/** Formats an ISO date for display, or returns null for a missing/invalid one. */
export function formatDate(iso: string | undefined): string | null {
	if (!iso) return null;

	const date = new Date(iso);
	if (Number.isNaN(date.getTime())) return null;

	return new Intl.DateTimeFormat("en-GB", {
		day: "numeric",
		month: "long",
		year: "numeric",
	}).format(date);
}

/** Month and year, for editorial feed dates. */
export function formatMonthYear(iso: string | undefined): string | null {
	if (!iso) return null;

	const date = new Date(iso);
	if (Number.isNaN(date.getTime())) return null;

	return new Intl.DateTimeFormat("en-GB", {
		month: "long",
		year: "numeric",
	}).format(date);
}
