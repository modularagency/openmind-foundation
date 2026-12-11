import { describe, expect, it } from "vitest";
import { SCAM_SCENARIOS, scoreAnswer, summarise } from "../src/lib/scam";

describe("SCAM_SCENARIOS", () => {
	it("ships five varied scenarios including one genuine message and a voice call", () => {
		expect(SCAM_SCENARIOS).toHaveLength(5);
		expect(SCAM_SCENARIOS.some((s) => s.channel === "call")).toBe(true);
		expect(SCAM_SCENARIOS.filter((s) => s.verdict === "genuine")).toHaveLength(
			1,
		);
		expect(new Set(SCAM_SCENARIOS.map((s) => s.channel)).size).toBeGreaterThan(
			1,
		);
		expect(
			SCAM_SCENARIOS.every((s) => s.signs.length >= 2 && s.action.length > 0),
		).toBe(true);
	});
});

describe("scoreAnswer", () => {
	it("is correct when the visitor matches the verdict", () => {
		const scam = SCAM_SCENARIOS.find((s) => s.verdict === "scam")!;
		const genuine = SCAM_SCENARIOS.find((s) => s.verdict === "genuine")!;

		expect(scoreAnswer(scam, "scam")).toBe(true);
		expect(scoreAnswer(scam, "genuine")).toBe(false);
		expect(scoreAnswer(genuine, "genuine")).toBe(true);
	});
});

describe("summarise", () => {
	it("counts correct answers and names the total", () => {
		const result = summarise([true, true, false, true]);

		expect(result.correct).toBe(3);
		expect(result.total).toBe(4);
		expect(result.message).toContain("3 of 4");
	});

	it("congratulates a clean sweep", () => {
		const result = summarise([true, true, true, true]);

		expect(result.message).toContain("all 4");
	});
});
