import { describe, expect, it } from "vitest";
import { STARTER_TOOLS } from "../src/data/starter-content";
import { filterTools } from "../src/lib/filter-tools";

describe("filterTools", () => {
	it("returns every tool for All with an empty query", () => {
		expect(filterTools(STARTER_TOOLS, "all", "")).toHaveLength(
			STARTER_TOOLS.length,
		);
	});

	it("filters by category", () => {
		const writing = filterTools(STARTER_TOOLS, "writing", "");

		expect(writing.length).toBeGreaterThan(0);
		expect(writing.every((tool) => tool.category === "writing")).toBe(true);
	});

	it("matches a query case-insensitively", () => {
		const results = filterTools(STARTER_TOOLS, "all", "GRAMM");

		expect(results.map((tool) => tool.name)).toContain("Grammarly");
	});

	it("returns nothing for punctuation the tools do not contain", () => {
		expect(filterTools(STARTER_TOOLS, "all", "!!!")).toEqual([]);
	});

	it("combines category and query", () => {
		expect(filterTools(STARTER_TOOLS, "safety-privacy", "zzz")).toEqual([]);
	});

	it("ignores surrounding whitespace", () => {
		expect(filterTools(STARTER_TOOLS, "all", "   canva  ").length).toBe(1);
	});
});
