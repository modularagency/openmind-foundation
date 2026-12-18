import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) =>
	readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

const tokens = read("src/styles/tokens.css");
const global = read("src/styles/global.css");
const designSystem = read("DESIGN_SYSTEM.md");
const agents = read("AGENTS.md");

describe("design system contract", () => {
	it("defines the canonical OpenMind tokens with exact values", () => {
		expect(tokens).toMatch(/--om-heading-max:\s*32px;/);
		expect(tokens).toMatch(/--om-gutter-mobile:\s*24px;/);
		expect(tokens).toMatch(/--om-gutter-tablet:\s*48px;/);
		expect(tokens).toMatch(/--om-gutter-desktop:\s*80px;/);
		expect(tokens).toMatch(/--om-content-max:\s*1440px;/);
		expect(tokens).toMatch(/--om-card-radius:\s*18px;/);
		expect(tokens).toMatch(
			/--om-card-border-hover:\s*rgb\(255 255 255 \/ 0\.24\);/,
		);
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
			"--om-heading-max",
			"--om-gutter-desktop",
			"--om-card-radius",
			"--om-card-border-hover",
			".om-card-link",
			"prefers-reduced-motion: reduce",
			"OpenMind™ News",
		]) {
			expect(designSystem).toContain(rule);
		}
		expect(designSystem).toMatch(/threshold of about\s+`0\.12`/);
	});

	it("links the canonical specification from AGENTS.md", () => {
		expect(agents).toContain("[DESIGN_SYSTEM.md](DESIGN_SYSTEM.md)");
		expect(agents).toContain("Follow `DESIGN_SYSTEM.md` exactly");
	});
});
