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
			bundle: false,
		});
	});

	it("maps optional estimated lesson time", () => {
		const view = toCourseView({
			id: "first-hour-ai",
			data: {
				title: "Your First Hour with AI",
				modules: [
					{
						title: "How AI actually works",
						duration: "10 min",
						summary: "A jargon-free look at how modern AI predicts words, images, and answers.",
					},
				],
			},
		});
		expect(view.modules?.[0]).toEqual({
			title: "How AI actually works",
			duration: "10 min",
			summary: "A jargon-free look at how modern AI predicts words, images, and answers.",
		});
	});

	it("maps lesson detail, reassurance copy and pricing", () => {
		const view = toCourseView({
			id: "first-hour-ai",
			data: {
				title: "Your First Hour with AI",
				who_for: "For anyone who would rather understand it than avoid it.",
				price_label: "Free",
				pricing_note: "No account and no payment.",
				next_step: "ai-at-work",
				modules: [
					{
						title: "What AI actually is",
						outcome: "Say what a chatbot does in one sentence.",
						guide: "Read the short explainer.",
						exercise: "Ask one harmless question.",
						tip: "Treat the answer as a draft.",
					},
				],
			},
		});

		expect(view.whoFor).toContain("rather understand it");
		expect(view.priceLabel).toBe("Free");
		expect(view.pricingNote).toBe("No account and no payment.");
		expect(view.nextStep).toBe("ai-at-work");
		expect(view.modules?.[0]).toEqual({
			title: "What AI actually is",
			outcome: "Say what a chatbot does in one sentence.",
			guide: "Read the short explainer.",
			exercise: "Ask one harmless question.",
			tip: "Treat the answer as a draft.",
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
			category: "writing-admin",
			url: "",
			pricing: "free",
			tags: [],
			featured: false,
		});
		expect(view.costNote).toBeUndefined();
		expect(view.safetyNote).toBeUndefined();
		expect(view.privacy).toBeUndefined();
		expect(view.bestFor).toBeUndefined();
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

	it("resolves an EmDash managed local media object from its storage key", () => {
		const view = toNewsView({
			id: "jim-browning-helping-everyday-people-stay-safe-from-scams",
			data: {
				title: "Jim Browning",
				standfirst: "A test entry.",
				featured_image: {
					id: "01M9YTR3X2EQE3T1KV4BMEJTHV",
					provider: "local",
					filename: "Jim Browning Article.avif",
					mimeType: "image/avif",
					width: 1920,
					height: 1080,
					alt: "A busy call centre.",
					caption: "Should not be exposed on the article image.",
					meta: {
						storageKey: "01M9YTR3X2S0N84EF7NH190R5G.01M9YTR44VMGCBJ3FFYEAZBR5A.avif",
					},
				},
			},
		});

		expect(view.image).toEqual({
			src: "/_emdash/api/media/file/01M9YTR3X2S0N84EF7NH190R5G.01M9YTR44VMGCBJ3FFYEAZBR5A.avif",
			alt: "A busy call centre.",
			width: 1920,
			height: 1080,
		});
	});

	it("tolerates a missing body and date", () => {
		const view = toNewsView({
			id: "bare",
			data: { title: "Bare", standfirst: "Just the top." },
		});

		expect(view.topic).toBe("policy-society");
		expect(view.body).toBeUndefined();
		expect(view.publishedAt).toBeUndefined();
		expect(view.whyItMatters).toBeUndefined();
		expect(view.takeaway).toBeUndefined();
	});
});
