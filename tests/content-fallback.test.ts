import { afterEach, describe, expect, it, vi } from "vitest";
import { loadWithFallback, withFallback } from "../src/lib/content-fallback";
import { STARTER_COURSES } from "../src/data/starter-content";

afterEach(() => {
	vi.restoreAllMocks();
});

describe("withFallback", () => {
	it("returns the starter content when the collection is empty", () => {
		const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

		const result = withFallback([], STARTER_COURSES, "courses");

		expect(result).toBe(STARTER_COURSES);
		expect(warn).toHaveBeenCalledTimes(1);
		expect(warn.mock.calls[0]?.[0]).toContain("courses");
	});

	it("keeps published entries when there are any", () => {
		const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
		const one = STARTER_COURSES[0]!;

		const result = withFallback([one], STARTER_COURSES, "courses");

		expect(result).toHaveLength(1);
		expect(result[0]).toBe(one);
		expect(warn).not.toHaveBeenCalled();
	});
});

describe("loadWithFallback", () => {
	it("falls back when the query rejects", async () => {
		const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

		const result = await loadWithFallback(
			async () => {
				throw new Error("D1 down");
			},
			STARTER_COURSES,
			"courses",
		);

		expect(result).toBe(STARTER_COURSES);
		expect(warn.mock.calls[0]?.[0]).toContain("courses");
	});

	it("passes through a successful query", async () => {
		const one = STARTER_COURSES[0]!;
		const result = await loadWithFallback(
			async () => [one],
			STARTER_COURSES,
			"courses",
		);

		expect(result).toEqual([one]);
	});
});
