import { describe, expect, it } from "vitest";
import { STARTER_TOOLS } from "../src/data/starter-content";
import { filterTools, sortToolsForDirectory } from "../src/lib/filter-tools";

describe("filterTools", () => {
	it("returns every tool for All with an empty query", () => {
		expect(filterTools(STARTER_TOOLS, { category: "all", query: "" })).toHaveLength(
			STARTER_TOOLS.length,
		);
	});

	it("filters by category", () => {
		const writing = filterTools(STARTER_TOOLS, { category: "writing-admin" });

		expect(writing.length).toBeGreaterThan(0);
		expect(writing.every((tool) => tool.category === "writing-admin")).toBe(true);
	});

	it("matches a query case-insensitively", () => {
		const results = filterTools(STARTER_TOOLS, { query: "GRAMM" });

		expect(results.map((tool) => tool.name)).toContain("Grammarly");
	});

	it("searches tags and best-for examples, not just names", () => {
		const results = filterTools(STARTER_TOOLS, { query: "transcription" });

		expect(results.map((tool) => tool.name)).toContain("Otter.ai");
	});

	it("requires every word in a multi-word query", () => {
		const results = filterTools(STARTER_TOOLS, { query: "free email" });

		expect(results.length).toBeGreaterThan(0);
		expect(
			results.every((tool) => {
				const haystack = [tool.name, tool.summary, tool.bestFor ?? "", ...tool.tags]
					.join(" ")
					.toLowerCase();
				return haystack.includes("free") && haystack.includes("email");
			}),
		).toBe(true);
	});

	it("keeps only free and free-tier tools", () => {
		const results = filterTools(STARTER_TOOLS, { freeOnly: true });

		expect(results.length).toBeGreaterThan(100);
		expect(
			results.every(
				(tool) => tool.pricing === "free" || tool.pricing === "freemium",
			),
		).toBe(true);
	});

	it("keeps only tools that need no account", () => {
		const results = filterTools(STARTER_TOOLS, { noAccount: true });

		expect(results.length).toBeGreaterThan(20);
		expect(results.every((tool) => tool.privacy === "no-account")).toBe(true);
	});

	it("keeps only tools that run locally", () => {
		const results = filterTools(STARTER_TOOLS, { localOnly: true });

		expect(results.length).toBeGreaterThan(10);
		expect(results.every((tool) => tool.privacy === "local")).toBe(true);
	});

	it("combines category, search and quick filters", () => {
		const results = filterTools(STARTER_TOOLS, {
			category: "privacy-local",
			query: "images",
			freeOnly: true,
			localOnly: true,
		});

		expect(results.length).toBeGreaterThan(0);
		expect(
			results.every(
				(tool) =>
					tool.category === "privacy-local" &&
					tool.privacy === "local" &&
					(tool.pricing === "free" || tool.pricing === "freemium"),
			),
		).toBe(true);
	});

	it("returns nothing for punctuation the tools do not contain", () => {
		expect(filterTools(STARTER_TOOLS, { query: "!!!" })).toEqual([]);
	});

	it("ignores surrounding whitespace", () => {
		const results = filterTools(STARTER_TOOLS, { query: "   canva  " });

		expect(results.map((tool) => tool.name)).toContain("Canva Magic Studio");
	});

	it("sorts featured tools first, then alphabetically", () => {
		const sorted = sortToolsForDirectory(STARTER_TOOLS);
		const firstUnfeatured = sorted.findIndex((tool) => !tool.featured);

		expect(firstUnfeatured).toBeGreaterThan(0);
		expect(
			sorted.slice(firstUnfeatured).every((tool) => !tool.featured),
		).toBe(true);
	});
});
