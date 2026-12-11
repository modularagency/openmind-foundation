import { describe, expect, it } from "vitest";
import {
	canonicalRedirectTarget,
	normalizeHost,
} from "../src/lib/canonical";

const url = (href: string) => new URL(href);

describe("normalizeHost", () => {
	it("strips ports and lowercases", () => {
		expect(normalizeHost("OpenMind.Foundation:443")).toBe(
			"openmind.foundation",
		);
	});

	it("keeps IPv6 literals intact", () => {
		expect(normalizeHost("[::1]:8787")).toBe("[::1]");
	});
});

describe("canonicalRedirectTarget", () => {
	it("sends plain HTTP on the apex to HTTPS, keeping path and query", () => {
		const target = canonicalRedirectTarget({
			url: url("http://openmind.foundation/courses?level=beginner"),
			hostHeader: "openmind.foundation",
			forwardedProto: "http",
			proxied: true,
		});

		expect(target?.toString()).toBe(
			"https://openmind.foundation/courses?level=beginner",
		);
	});

	it("sends www to the apex over HTTPS", () => {
		const target = canonicalRedirectTarget({
			url: url("https://www.openmind.foundation/forum?category=everyday"),
			hostHeader: "www.openmind.foundation",
			forwardedProto: "https",
			proxied: true,
		});

		expect(target?.toString()).toBe(
			"https://openmind.foundation/forum?category=everyday",
		);
	});

	it("sends www over HTTP straight to HTTPS on the apex", () => {
		const target = canonicalRedirectTarget({
			url: url("http://www.openmind.foundation/"),
			hostHeader: "www.openmind.foundation",
			forwardedProto: "http",
			proxied: true,
		});

		expect(target?.toString()).toBe("https://openmind.foundation/");
	});

	it("leaves a canonical HTTPS request alone", () => {
		const target = canonicalRedirectTarget({
			url: url("https://openmind.foundation/news"),
			hostHeader: "openmind.foundation",
			forwardedProto: "https",
			proxied: true,
		});

		expect(target).toBeNull();
	});

	it("leaves local previews alone", () => {
		const target = canonicalRedirectTarget({
			url: url("http://localhost:8787/courses"),
			hostHeader: "localhost:8787",
			forwardedProto: "http",
			proxied: false,
		});

		expect(target).toBeNull();
	});

	it("leaves the workers.dev preview alone", () => {
		const target = canonicalRedirectTarget({
			url: url("https://openmind-foundation.example.workers.dev/"),
			hostHeader: "openmind-foundation.example.workers.dev",
			forwardedProto: "https",
			proxied: true,
		});

		expect(target).toBeNull();
	});
});
