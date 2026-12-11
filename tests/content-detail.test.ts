import { describe, expect, it } from "vitest";
import { chooseDetailFallback } from "../src/lib/content-fallback";
import { STARTER_COURSES } from "../src/data/starter-content";

describe("chooseDetailFallback", () => {
	it("returns the starter entry when nothing is published yet", () => {
		const result = chooseDetailFallback(STARTER_COURSES, "first-hour-ai", 0);

		expect(result?.title).toBe("Your First Hour with AI");
	});

	it("returns nothing for an unknown slug even before setup", () => {
		expect(chooseDetailFallback(STARTER_COURSES, "not-a-course", 0)).toBeNull();
	});

	it("never resurrects starter content once the collection has published entries", () => {
		expect(chooseDetailFallback(STARTER_COURSES, "first-hour-ai", 3)).toBeNull();
	});
});
