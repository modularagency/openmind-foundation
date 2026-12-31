import { describe, expect, it } from "vitest";
import {
	WORKSHOP_LOCATIONS,
	formatWorkshopPrice,
	locationById,
} from "../src/data/workshop-locations";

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

	it("formats prices and resolves a city by id", () => {
		expect(formatWorkshopPrice(95)).toBe("£95");
		expect(locationById("edinburgh")?.city).toBe("Edinburgh");
		expect(locationById("unknown")).toBeUndefined();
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

	it("does not invent a rolling sample timetable", async () => {
		const module = await import("../src/data/workshop-locations");
		expect("sessionsForLocation" in module).toBe(false);
		expect("allWorkshopSessions" in module).toBe(false);
	});
});
