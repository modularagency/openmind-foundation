import { describe, expect, it } from "vitest";
import { analyseMessage } from "../src/lib/scam-analysis";

describe("analyseMessage", () => {
	it("reports no flags for an ordinary message", () => {
		const result = analyseMessage(
			"Hi, the meeting has moved to Thursday at ten. See you then.",
		);
		expect(result.flags).toHaveLength(0);
		expect(result.risk).toBe("none");
		expect(result.verify.length).toBeGreaterThan(0);
	});

	it("catches urgency, payment and a link together", () => {
		const result = analyseMessage(
			"URGENT: your bank account is suspended. Pay the fee at http://secure-bank.top/verify within 24 hours.",
		);
		expect(result.risk).toBe("many");
		const ids = result.flags.map((flag) => flag.id);
		expect(ids).toContain("urgency");
		expect(ids).toContain("payment");
		expect(ids).toContain("link");
	});

	it("flags codes and impersonation without calling them proof", () => {
		const result = analyseMessage(
			"Microsoft Support here. Read me the one-time code from your phone.",
		);
		const ids = result.flags.map((flag) => flag.id);
		expect(ids).toContain("impersonation");
		expect(ids).toContain("codes");
		expect(result.summary.toLowerCase()).toContain("verify");
	});
});
