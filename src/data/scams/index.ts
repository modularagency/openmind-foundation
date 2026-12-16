import type { CategoryId, ScamRecord } from "./types";
import { GROUP_A_SCAMS } from "./group-a-investment";
import { GROUP_B_SCAMS } from "./group-b-impersonation";
import { GROUP_C_SCAMS } from "./group-c-account";
import { GROUP_D_SCAMS } from "./group-d-messages";
import { GROUP_E_SCAMS } from "./group-e-everyday";
import { GROUP_F_SCAMS } from "./group-f-authority";
import { SCAM_CATEGORIES } from "./categories";

export const SCAM_RECORDS: ScamRecord[] = [
	...GROUP_A_SCAMS,
	...GROUP_B_SCAMS,
	...GROUP_C_SCAMS,
	...GROUP_D_SCAMS,
	...GROUP_E_SCAMS,
	...GROUP_F_SCAMS,
];

export { SCAM_CATEGORIES };
export * from "./types";
export * from "./contacts";
export * from "./sources";
export * from "./categories";
export * from "./glossary";
export * from "./recovery";

export function getScamBySlug(slug: string): ScamRecord | undefined {
	return SCAM_RECORDS.find((record) => record.slug === slug);
}

export function getScamById(id: string): ScamRecord | undefined {
	return SCAM_RECORDS.find((record) => record.id === id);
}

export function filterScams(options: {
	category?: CategoryId | "all";
	channel?: string;
	query?: string;
}): ScamRecord[] {
	const query = (options.query ?? "").trim().toLowerCase();
	return SCAM_RECORDS.filter((record) => {
		if (options.category && options.category !== "all" && record.category !== options.category) return false;
		if (options.channel && options.channel !== "all" && !record.channels.includes(options.channel as never)) return false;
		if (!query) return true;
		const haystack = [
			record.title,
			...record.aliases,
			record.plainEnglishSummary,
			...record.commonTactics,
			...(record.redFlagPhrases ?? []),
		]
			.join(" ")
			.toLowerCase();
		return haystack.includes(query);
	});
}

export const SCAM_REVIEW_DATE = "2026-12-16";
