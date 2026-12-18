import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
	parseTokens,
	resolveToken,
	validateDesignSystem,
} from "../scripts/validate-design-system.mjs";

const read = (path: string) =>
	readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

const tokens = read("src/styles/tokens.css");
const global = read("src/styles/global.css");
const designSystem = read("DESIGN_SYSTEM.md");
const agents = read("AGENTS.md");

describe("design system contract", () => {
	it("defines the coupled --u rhythm equations with exact values", () => {
		expect(tokens).toMatch(/--u:\s*8px;/);
		expect(tokens).toMatch(
			/--om-reference-heading-size:\s*calc\(var\(--u\) \* 4\);/,
		);
		expect(tokens).toMatch(
			/--om-heading-max:\s*var\(--om-reference-heading-size\);/,
		);
		expect(tokens).toMatch(/--om-gutter-mobile:\s*calc\(var\(--u\) \* 3\);/);
		expect(tokens).toMatch(/--om-gutter-tablet:\s*calc\(var\(--u\) \* 6\);/);
		expect(tokens).toMatch(/--om-gutter-desktop:\s*calc\(var\(--u\) \* 10\);/);
		expect(tokens).toMatch(/--om-content-max:\s*calc\(var\(--u\) \* 180\);/);
		expect(tokens).toMatch(
			/--om-card-padding-compact:\s*calc\(var\(--u\) \* 3\);/,
		);
		expect(tokens).toMatch(/--om-grid-gap:\s*calc\(var\(--u\) \* 4\);/);
		expect(tokens).toMatch(/--om-card-radius:\s*18px;/);
		expect(tokens).toMatch(
			/--om-card-border-hover:\s*rgb\(255 255 255 \/ 0\.24\);/,
		);
	});

	it("derives the restrained heading scale and paired leading", () => {
		const map = parseTokens(tokens);
		expect(resolveToken("--om-heading-max", map)?.value).toBe(32);
		expect(resolveToken("--om-heading-step-2", map)?.value).toBeCloseTo(25.6);
		expect(resolveToken("--om-heading-step-3", map)?.value).toBeCloseTo(20.48);
		expect(resolveToken("--measure", map)?.value).toBe(62);
		expect(resolveToken("--measure-wide", map)?.value).toBe(65);
	});

	it("wires legacy layout aliases to the OpenMind tokens", () => {
		expect(tokens).toMatch(/--gutter-mobile:\s*var\(--om-gutter-mobile\);/);
		expect(tokens).toMatch(/--gutter-tablet:\s*var\(--om-gutter-tablet\);/);
		expect(tokens).toMatch(/--gutter-desktop:\s*var\(--om-gutter-desktop\);/);
		expect(tokens).toMatch(/--content-max:\s*var\(--om-content-max\);/);
		expect(tokens).toMatch(/--radius-card:\s*var\(--om-card-radius\);/);
	});

	it("provides the canonical .om-card-link stretched-link utilities", () => {
		expect(global).toMatch(/\.om-card-interactive\s*\{/);
		expect(global).toMatch(/\.card-interactive\s*\{/);
		expect(global).toMatch(/\.om-card-link\s*\{/);
		expect(global).toMatch(/\.card-link\s*\{/);
		expect(global).toMatch(/\.om-card-link::after\s*\{/);
		expect(global).toMatch(/\.card-link::after\s*\{/);
		expect(global).toMatch(/\.om-card-link::after\s*\{[^}]*inset:\s*0;/);
		expect(global).toMatch(/\.om-card-link::after\s*\{[^}]*z-index:\s*1;/);
		expect(global).toMatch(/\.om-card-secondary[\s\S]*?z-index:\s*2;/);
		expect(global).toContain("var(--om-card-border-hover)");
		expect(global).toContain("var(--om-card-radius)");
	});

	it("documents every non-negotiable design-system section", () => {
		for (const heading of [
			"## Visual Hierarchy, Page Balance & Typographic Discipline",
			"## Coupled rhythm and proportion contract",
			"## A. Editorial voice and titling",
			"## B. Typography scale and hierarchy",
			"## C. Spatial rhythm, containers and margins",
			"## D. Card architecture and unified interaction rule",
			"## E. Layout stability and anti-jump rules",
			"## F. Scroll choreography and edge masks",
			"## G. Media and multi-column grid patterns",
		]) {
			expect(designSystem).toContain(heading);
		}

		for (const rule of [
			"--u: 8px",
			"--om-heading-max",
			"--om-type-ratio",
			"--om-gutter-desktop",
			"--om-card-radius",
			"--om-card-border-hover",
			"--leading-display",
			"--leading-body-compact",
			"--tracking-display",
			".om-card-link",
			".om-pill",
			".om-split",
			".om-sticky-rail",
			"prefers-reduced-motion: reduce",
			"white-space: nowrap",
			"OpenMind™ News",
			"On in Edinburgh",
		]) {
			expect(designSystem).toContain(rule);
		}
		expect(designSystem).toMatch(/threshold of about\s+`0\.12`/);
	});

	it("passes the coupled rhythm and structural validation", () => {
		expect(validateDesignSystem().errors).toEqual([]);
	});

	it("links the canonical specification from AGENTS.md", () => {
		expect(agents).toContain("[DESIGN_SYSTEM.md](DESIGN_SYSTEM.md)");
		expect(agents).toContain("Follow `DESIGN_SYSTEM.md` exactly");
	});
});
