/**
 * Small helpers that keep page titles and descriptions within the limits
 * search engines and link previews actually use.
 */

/** Trim to a word boundary and mark the cut, never mid-word. */
function cutAtWord(value: string, max: number): string {
	if (value.length <= max) return value;
	const slice = value.slice(0, max + 1);
	const lastSpace = slice.lastIndexOf(" ");
	const base = (lastSpace > max * 0.5 ? slice.slice(0, lastSpace) : slice.slice(0, max))
		.replace(/[\s,;:.—–-]+$/u, "")
		.trimEnd();
	return `${base}…`;
}

/** A meta description under 160 characters, cut cleanly when it is too long. */
export function clampDescription(
	value: string | null | undefined,
	max = 155,
): string {
	const clean = (value ?? "").replace(/\s+/g, " ").trim();
	return cutAtWord(clean, max);
}

/** Keep one consistent brand suffix and strip duplicate/piped variants. */
export function composeTitle(
	title: string,
	siteTitle: string,
	max = 68,
): string {
	const suffix = ` — ${siteTitle}`;
	const plainSiteTitle = siteTitle.replace(/™/g, "");
	let clean = title.replace(/\s+/g, " ").trim();
	clean = clean
		.replaceAll(/\bOpenMind Foundation\b/gi, siteTitle)
		.replace(/(?:\s*[—–|-]\s*OpenMind™?\s*Foundation)+\s*$/gi, "")
		.trim();

	if (clean === siteTitle || clean === plainSiteTitle) return siteTitle;
	if (clean.endsWith(siteTitle) || clean.endsWith(plainSiteTitle)) {
		return clean;
	}
	if (`${clean}${suffix}`.length <= max) return `${clean}${suffix}`;
	return `${cutAtWord(clean, max - suffix.length)}${suffix}`;
}
