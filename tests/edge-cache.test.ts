import { describe, expect, it } from "vitest";
import {
	cacheKeyUrl,
	isCacheableRequest,
	isPrivatePath,
} from "../src/lib/edge-cache";

describe("edge cache route policy", () => {
	it("marks dynamic and authenticated routes private", () => {
		for (const path of [
			"/api/chat",
			"/_emdash/admin",
			"/admin",
			"/learn",
			"/checkout/success",
			"/booking/success",
			"/reporting",
			"/courses/first-hour-ai/learn",
			"/workshops/foo/attendance",
			"/workshops/confirmed/1",
		]) {
			expect(isPrivatePath(path)).toBe(true);
		}
	});

	it("keeps public editorial and catalogue pages cacheable", () => {
		for (const path of ["/", "/about", "/tools", "/news", "/courses/first-hour-ai"]) {
			expect(isPrivatePath(path)).toBe(false);
		}
	});

	it("only caches clean anonymous GET/HEAD requests", () => {
		const base = {
			method: "GET",
			pathname: "/about",
			search: "",
			cookie: null,
			authorization: null,
		};
		expect(isCacheableRequest(base)).toBe(true);
		expect(isCacheableRequest({ ...base, method: "POST" })).toBe(false);
		expect(isCacheableRequest({ ...base, search: "?x=1" })).toBe(false);
		expect(isCacheableRequest({ ...base, cookie: "a=1" })).toBe(false);
		expect(isCacheableRequest({ ...base, authorization: "Bearer x" })).toBe(false);
		expect(isCacheableRequest({ ...base, pathname: "/api/chat" })).toBe(false);
	});

	it("keys the cache by route and build id", () => {
		expect(cacheKeyUrl("https://openmind.foundation", "/about", "b1")).toBe(
			"https://openmind.foundation/about?__om_build=b1",
		);
	});
});
