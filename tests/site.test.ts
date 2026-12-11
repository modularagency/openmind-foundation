import { describe, expect, it } from "vitest";
import { absoluteUrl, PRODUCTION_ORIGIN, publicOrigin } from "../src/lib/site";

describe("publicOrigin", () => {
	it("keeps the request origin in local dev", () => {
		expect(publicOrigin("http://localhost:4321", true)).toBe(
			"http://localhost:4321",
		);
	});

	it("uses the production domain regardless of the request host", () => {
		expect(publicOrigin("https://openmind-foundation.workers.dev", false)).toBe(
			PRODUCTION_ORIGIN,
		);
		expect(publicOrigin("https://www.openmind.foundation", false)).toBe(
			PRODUCTION_ORIGIN,
		);
	});
});

describe("absoluteUrl", () => {
	it("joins a root path to the origin", () => {
		expect(absoluteUrl("/courses", PRODUCTION_ORIGIN)).toBe(
			"https://openmind.foundation/courses",
		);
	});

	it("keeps the home page at the origin root", () => {
		expect(absoluteUrl("/", PRODUCTION_ORIGIN)).toBe(
			"https://openmind.foundation/",
		);
	});
});
