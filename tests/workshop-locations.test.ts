import { describe, expect, it } from "vitest";
import {
	WORKSHOP_LOCATIONS,
	allWorkshopSessions,
	formatSessionDate,
	formatWorkshopPrice,
	sessionsForLocation,
} from "../src/data/workshop-locations";

const now = new Date(2026, 11, 13, 9, 0, 0);

describe("workshop locations", () => {
	it("offers the four paid cities with unique ids and prices", () => {
		expect(WORKSHOP_LOCATIONS.map((item) => item.id)).toEqual([
			"inverness",
			"edinburgh",
			"manchester",
			"london",
		]);
		expect(new Set(WORKSHOP_LOCATIONS.map((item) => item.price)).size).toBe(4);
		expect(WORKSHOP_LOCATIONS.every((item) => item.price >= 90)).toBe(true);
	});

	it("generates eight weeks of future sessions per city", () => {
		for (const location of WORKSHOP_LOCATIONS) {
			const sessions = sessionsForLocation(location, now);
			expect(sessions).toHaveLength(8 * location.times.length);
			expect(
				sessions.every(
					(session) =>
						new Date(`${session.date}T00:00:00`) > now &&
						session.spots > 0 &&
						session.price === location.price,
				),
			).toBe(true);
			expect(new Set(sessions.map((session) => session.id)).size).toBe(
				sessions.length,
			);
		}
	});

	it("builds the full programme and a readable date", () => {
		const all = allWorkshopSessions(now);
		expect(all).toHaveLength(48);
		expect(formatSessionDate(all[0].date)).toMatch(/\d{1,2} \w+ 20\d{2}/);
		expect(formatWorkshopPrice(95)).toBe("£95");
	});

	it("keeps every city SEO description under 160 characters", () => {
		for (const location of WORKSHOP_LOCATIONS) {
			expect(location.seoDescription.length).toBeLessThan(160);
			expect(location.seoDescription.length).toBeGreaterThan(110);
		}
		expect(
			new Set(
				WORKSHOP_LOCATIONS.map((location) => location.seoDescription),
			).size,
		).toBe(WORKSHOP_LOCATIONS.length);
	});
});
