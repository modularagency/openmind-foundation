import { describe, expect, it } from "vitest";
import { STARTER_TOOLS } from "../src/data/starter-content";
import { TOOLS_CATALOGUE } from "../src/data/tools";
import {
	PRICING_LABELS,
	TOOL_CATEGORIES,
	TOOL_PRIVACY_LABELS,
} from "../src/lib/types";

describe("tools catalogue", () => {
	it("holds at least 200 real tools", () => {
		expect(TOOLS_CATALOGUE.length).toBeGreaterThanOrEqual(200);
	});

	it("has a complete entry for every tool", () => {
		for (const tool of TOOLS_CATALOGUE) {
			expect(tool.slug).toMatch(/^[a-z0-9-]+$/);
			expect(tool.name.length).toBeGreaterThan(1);
			expect(tool.summary.length).toBeGreaterThan(20);
			expect(tool.bestFor.length).toBeGreaterThan(15);
			expect(tool.url).toMatch(/^https:\/\//);
			expect(TOOL_CATEGORIES).toContain(tool.category);
			expect(PRICING_LABELS[tool.pricing]).toBeTruthy();
			expect(TOOL_PRIVACY_LABELS[tool.privacy]).toBeTruthy();
			expect(tool.tags.length).toBeGreaterThanOrEqual(2);
		}
	});

	it("uses unique slugs, names and website addresses", () => {
		const slugs = new Set(TOOLS_CATALOGUE.map((tool) => tool.slug));
		const names = new Set(TOOLS_CATALOGUE.map((tool) => tool.name));
		const urls = new Set(
			TOOLS_CATALOGUE.map((tool) => tool.url.replace(/\/+$/, "").toLowerCase()),
		);

		expect(slugs.size).toBe(TOOLS_CATALOGUE.length);
		expect(names.size).toBe(TOOLS_CATALOGUE.length);
		expect(urls.size).toBe(TOOLS_CATALOGUE.length);
	});

	it("covers all nine everyday categories", () => {
		for (const category of TOOL_CATEGORIES) {
			const count = TOOLS_CATALOGUE.filter(
				(tool) => tool.category === category,
			).length;
			expect(count).toBeGreaterThan(15);
		}
	});

	it("never points at a placeholder address", () => {
		for (const tool of TOOLS_CATALOGUE) {
			expect(tool.url).not.toMatch(
				/example\.(com|org)|localhost|placeholder|your-?domain/i,
			);
		}
	});

	it("keeps the CMS seed in step with the catalogue", () => {
		expect(STARTER_TOOLS).toHaveLength(TOOLS_CATALOGUE.length);
		expect(new Set(STARTER_TOOLS.map((tool) => tool.slug))).toEqual(
			new Set(TOOLS_CATALOGUE.map((tool) => tool.slug)),
		);
		expect(
			STARTER_TOOLS.every(
				(tool) => tool.tags.length >= 2 && Boolean(tool.bestFor) && Boolean(tool.privacy),
			),
		).toBe(true);
	});
});
