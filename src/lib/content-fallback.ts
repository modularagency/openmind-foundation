/**
 * Keeps the public pages rendering when EmDash has no published content yet
 * (before setup, on an empty database, or when a D1 query fails).
 */
export function withFallback<T>(entries: T[], starter: T[], label: string): T[] {
	if (entries.length > 0) return entries;

	console.warn(`[openmind] no published ${label}; using starter content`);
	return starter;
}

export async function loadWithFallback<T>(
	source: () => Promise<T[]>,
	starter: T[],
	label: string,
): Promise<T[]> {
	let entries: T[] = [];

	try {
		entries = await source();
	} catch (error) {
		console.warn(
			`[openmind] ${label} query failed; using starter content`,
			error,
		);
	}

	return withFallback(entries, starter, label);
}
