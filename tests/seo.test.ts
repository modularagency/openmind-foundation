import { describe, expect, it } from "vitest";
import { clampDescription, composeTitle } from "../src/lib/seo";

const BRAND = "OpenMind™ Foundation";

describe("composeTitle", () => {
	it("appends the brand once", () => {
		expect(composeTitle("Beginner AI courses", BRAND)).toBe(
			`Beginner AI courses — ${BRAND}`,
		);
	});

	it("keeps a title that already carries the brand", () => {
		const title = `Beginner AI courses — ${BRAND}`;
		expect(composeTitle(title, BRAND)).toBe(title);
	});

	it("does not double the brand on the homepage", () => {
		expect(composeTitle("AI Learning and Digital Safety", BRAND)).toBe(
			`AI Learning and Digital Safety — ${BRAND}`,
		);
	});

	it("normalises a pipe suffix to one em-dash suffix", () => {
		expect(
			composeTitle("Teaching AI Safety in Your Community | OpenMind™ Foundation", BRAND),
		).toBe(`Teaching AI Safety in Your Community — ${BRAND}`);
	});

	it("normalises plain brand spelling and avoids a second suffix", () => {
		expect(composeTitle("About OpenMind Foundation", BRAND)).toBe(
			`About ${BRAND}`,
		);
		expect(composeTitle("OpenMind™ News", BRAND)).toBe(
			`OpenMind™ News — ${BRAND}`,
		);
	});

	it("cuts a long headline at a word boundary", () => {
		const title = composeTitle(
			"A very long article headline that keeps going well past a sensible length",
			BRAND,
		);
		expect(title.length).toBeLessThanOrEqual(70);
		expect(title.endsWith(` — ${BRAND}`)).toBe(true);
		expect(title).toContain("…");
		expect(title).not.toContain("  ");
	});
});

describe("clampDescription", () => {
	it("leaves a description under the limit alone", () => {
		const value = "A short, plain-English description.";
		expect(clampDescription(value)).toBe(value);
	});

	it("keeps long copy under 160 characters without cutting a word", () => {
		const value =
			"Plain English lessons for everyday life and work. ".repeat(8);
		const clamped = clampDescription(value);

		expect(clamped.length).toBeLessThan(160);
		expect(clamped.endsWith("…")).toBe(true);
		expect(clamped).not.toMatch(/\s…$/);
		expect(value.startsWith(clamped.slice(0, -1))).toBe(true);
	});

	it("collapses whitespace before measuring", () => {
		expect(clampDescription("  Plain   English\nlessons  ")).toBe(
			"Plain English lessons",
		);
	});
});
