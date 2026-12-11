import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("emdash", () => ({
	getSiteSettingsWithCacheHint: vi.fn(),
}));

import { getSiteSettingsWithCacheHint } from "emdash";
import { loadSiteIdentity } from "../src/lib/site-info";

const mockedSettings = vi.mocked(getSiteSettingsWithCacheHint);

beforeEach(() => {
	vi.restoreAllMocks();
	vi.spyOn(console, "warn").mockImplementation(() => {});
});

describe("loadSiteIdentity", () => {
	it("uses the settings from the CMS when they load", async () => {
		mockedSettings.mockResolvedValue({
			data: { title: "Open Mind", tagline: "Lessons" },
			cacheHint: undefined,
		} as never);

		const identity = await loadSiteIdentity();

		expect(identity.siteTitle).toBe("Open Mind");
		expect(identity.siteTagline).toBe("Lessons");
	});

	it("falls back to the built-in identity when the query throws", async () => {
		mockedSettings.mockRejectedValue(new Error("D1 down"));

		const identity = await loadSiteIdentity();

		expect(identity.siteTitle).toBe("Open Mind Foundation");
		expect(identity.siteTagline).toContain("digital safety");
		expect(console.warn).toHaveBeenCalled();
	});
});
