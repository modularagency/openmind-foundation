import type { ToolCategory, ToolView } from "./types";

export function filterTools(
	tools: ToolView[],
	category: ToolCategory | "all",
	query: string,
): ToolView[] {
	const needle = query.trim().toLowerCase();

	return tools.filter((tool) => {
		if (category !== "all" && tool.category !== category) return false;
		if (needle.length === 0) return true;

		return (
			tool.name.toLowerCase().includes(needle) ||
			tool.summary.toLowerCase().includes(needle)
		);
	});
}
