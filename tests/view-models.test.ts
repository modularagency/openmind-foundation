import { describe, expect, it } from "vitest";
import { toCourseView, toNewsView, toToolView } from "../src/lib/view-models";

describe("toCourseView", () => {
	it("maps a full entry from the seed shape", () => {
		const view = toCourseView({
			id: "first-hour-ai",
			data: {
				title: "Your First Hour with AI",
				summary: "What it is, what it is not.",
				level: "beginner",
				pathway: "everyday",
				duration: "5 short lessons",
				format: "self-paced",
				lesson_count: 5,
			},
		});

		expect(view).toMatchObject({
			slug: "first-hour-ai",
			title: "Your First Hour with AI",
			summary: "What it is, what it is not.",
			level: "beginner",
			pathway: "everyday",
			duration: "5 short lessons",
			format: "self-paced",
			lessonCount: 5,
		});
	});

	it("survives a sparse entry", () => {
		const view = toCourseView({ id: "only-title", data: { title: "Only" } });

		expect(view).toEqual({
			slug: "only-title",
			title: "Only",
			summary: "",
			level: "beginner",
			pathway: "everyday",
			duration: "",
			format: "self-paced",
			lessonCount: 0,
		});
	});
});

describe("toToolView", () => {
	it("defaults optional copy and pricing", () => {
		const view = toToolView({
			id: "notebooklm",
			data: { name: "NotebookLM", summary: "Notes that talk back." },
		});

		expect(view).toMatchObject({
			slug: "notebooklm",
			name: "NotebookLM",
			category: "everyday-help",
			url: "",
			pricing: "free",
		});
		expect(view.costNote).toBeUndefined();
		expect(view.safetyNote).toBeUndefined();
	});
});

describe("toNewsView", () => {
	it("serialises a Date publishedAt to an ISO string", () => {
		const view = toNewsView({
			id: "labels",
			data: {
				title: "What AI labels mean",
				standfirst: "A label is a start, not a guarantee.",
				topic: "tools",
				publishedAt: new Date("2026-11-02T09:00:00Z"),
			},
		});

		expect(view.publishedAt).toBe("2026-11-02T09:00:00.000Z");
		expect(view.readTime).toBeUndefined();
	});

	it("tolerates a missing body and date", () => {
		const view = toNewsView({
			id: "bare",
			data: { title: "Bare", standfirst: "Just the top." },
		});

		expect(view.topic).toBe("policy-society");
		expect(view.body).toBeUndefined();
		expect(view.publishedAt).toBeUndefined();
		expect(view.whatHappened).toBeUndefined();
		expect(view.whyItMatters).toBeUndefined();
		expect(view.takeaway).toBeUndefined();
	});
});
