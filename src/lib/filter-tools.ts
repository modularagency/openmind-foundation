import {
	TOOL_CATEGORY_LABELS,
	TOOL_PRIVACY_LABELS,
	type ToolCategory,
	type ToolView,
} from "./types";

export interface ToolFilterOptions {
	category?: ToolCategory | "all";
	query?: string;
	/** Free, or a free tier with paid extras. */
	freeOnly?: boolean;
	/** Works without creating an account. */
	noAccount?: boolean;
	/** Runs on your own device rather than a company server. */
	localOnly?: boolean;
}

/** Lowercase, flatten punctuation and ampersands, so "e-mail" finds "email". */
const normalise = (value: string) =>
	value
		.toLowerCase()
		.replace(/&/g, " and ")
		.replace(/[^\p{L}\p{N}]+/gu, " ")
		.trim();

export function filterTools(
	tools: ToolView[],
	options: ToolFilterOptions = {},
): ToolView[] {
	const category = options.category ?? "all";
	const rawQuery = (options.query ?? "").trim();
	const tokens = normalise(rawQuery).split(" ").filter(Boolean);

	/* A query of pure punctuation is a search for nothing, not for everything. */
	if (rawQuery.length > 0 && tokens.length === 0) return [];

	return tools.filter((tool) => {
		if (category !== "all" && tool.category !== category) return false;

		if (
			options.freeOnly &&
			tool.pricing !== "free" &&
			tool.pricing !== "freemium"
		) {
			return false;
		}

		if (options.noAccount && tool.privacy !== "no-account") return false;
		if (options.localOnly && tool.privacy !== "local") return false;

		if (tokens.length === 0) return true;

		const haystack = normalise(
			[
				tool.name,
				tool.summary,
				tool.bestFor ?? "",
				tool.tags.join(" "),
				TOOL_CATEGORY_LABELS[tool.category],
				tool.privacy ? TOOL_PRIVACY_LABELS[tool.privacy] : "",
			].join(" "),
		);

		return tokens.every((token) => haystack.includes(token));
	});
}

/** Featured tools first, then alphabetical, for a stable browse order. */
export function sortToolsForDirectory(tools: ToolView[]): ToolView[] {
	return [...tools].sort(
		(a, b) =>
			Number(Boolean(b.featured)) - Number(Boolean(a.featured)) ||
			a.name.localeCompare(b.name),
	);
}
