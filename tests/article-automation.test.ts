import { describe, expect, it } from "vitest";
import {
	buildMessages,
	collectCoverage,
	generateWithFallback,
	modelCandidates,
	parseModelJson,
	pickSuggestedAngle,
	pickTopic,
	slugify,
	validateAndNormalizeArticle,
} from "../scripts/generate-article.mjs";

const sentence =
	"Pause and check who sent the message before you tap any link or send money to an unfamiliar account.";

function validRaw() {
	const paragraph = `${sentence} ${sentence}`;
	return {
		title: "How to check a suspicious message before you act",
		standfirst:
			"A calm, practical guide to checking suspicious messages before you reply, tap a link or send money to someone you do not know.",
		slug: "check-suspicious-message-before-acting",
		angle: "A calm five-minute check for suspicious messages",
		topic: "safety-scams",
		keywords: [
			"scam safety",
			"suspicious messages",
			"online safety",
			"AI scams",
			"verification",
		],
		why_it_matters:
			"Scam messages often rush people into acting before they check the sender. A simple pause gives you time to verify the request through a route you choose.",
		practical_takeaway:
			"Before replying or paying, open the organisation's official app or website yourself and check the request there.",
		body: [
			{ style: "normal", text: paragraph },
			{ style: "h2", text: "Check the sender first" },
			{ style: "normal", text: paragraph },
			{ style: "normal", text: paragraph },
			{ style: "h2", text: "Pause before you share" },
			{ style: "normal", text: paragraph },
			{ style: "normal", text: paragraph },
			{ style: "normal", text: paragraph },
			{ style: "normal", text: paragraph },
			{ style: "normal", text: paragraph },
			{ style: "normal", text: paragraph },
			{ style: "normal", text: paragraph },
			{ style: "normal", text: paragraph },
			{ style: "list-item", text: "Pause and check the sender." },
			{ style: "list-item", text: "Open the official app yourself." },
			{ style: "list-item", text: "Ask someone you trust before paying." },
		],
	};
}

function context(overrides = {}) {
	return {
		date: "2026-12-17",
		topic: "safety-scams",
		usedSlugs: new Set(["existing-article"]),
		usedTitles: new Set(["existing-article-title"]),
		usedAngles: new Set(["existing-angle"]),
		...overrides,
	};
}

describe("article automation generator", () => {
	it("slugifies headlines into URL-safe hyphenated slugs", () => {
		expect(slugify("What 'AI-generated' labels tell you?")).toBe(
			"what-ai-generated-labels-tell-you",
		);
	});

	it("parses JSON wrapped in a code fence", () => {
		expect(parseModelJson('```json\n{"title":"A title"}\n```')).toEqual({
			title: "A title",
		});
	});

	it("validates and converts a good article into EmDash Portable Text", () => {
		const result = validateAndNormalizeArticle(validRaw(), context());
		expect(result.entry.id).toBe("check-suspicious-message-before-acting");
		expect(result.entry.status).toBe("published");
		expect(result.entry.data.topic).toBe("safety-scams");
		expect(result.entry.data.keywords).toContain("scam safety");
		expect(result.entry.data.body[0]).toMatchObject({
			_type: "block",
			style: "normal",
		});
		expect(result.entry.data.body[0].listItem).toBeUndefined();
		expect(
			result.entry.data.body.filter(
				(block: { listItem?: string }) => block.listItem === "bullet",
			),
		).toHaveLength(3);
		expect(result.ledgerEntry).toMatchObject({
			slug: "check-suspicious-message-before-acting",
			topic: "safety-scams",
			source: "automated",
		});
	});

	it("accepts optional inline image blocks without changing legacy articles", () => {
		const legacy = validateAndNormalizeArticle(validRaw(), context());
		expect(
			legacy.entry.data.body.filter(
				(block: { _type?: string }) => block._type === "image",
			),
		).toHaveLength(0);
		expect(legacy.summary.images).toBe(0);

		const withImages = validRaw();
		const body = withImages.body as Array<Record<string, unknown>>;
		body.splice(2, 0, {
			style: "image",
			slot: "inline-1",
			descriptor: "sender-check",
			src: "/images/news/check-suspicious-message-before-acting-sender-check.webp",
			alt: "A person checking a suspicious text beside a printed checklist.",
			caption: "Illustration: created with AI",
			width: 1152,
			height: 768,
			placeholder: true,
		});
		body.splice(11, 0, {
			style: "image",
			slot: "inline-2",
			descriptor: "pause-before-sharing",
			src: "/images/news/check-suspicious-message-before-acting-pause-before-sharing.webp",
			alt: "A phone resting beside a handwritten pause note on a wooden table.",
			caption: "Illustration: created with AI",
			width: 1152,
			height: 768,
			placeholder: true,
		});

		const result = validateAndNormalizeArticle(withImages, context());
		const images = result.entry.data.body.filter(
			(block: { _type?: string }) => block._type === "image",
		);
		expect(images).toHaveLength(2);
		expect(images[0]).toMatchObject({
			_type: "image",
			slot: "inline-1",
			descriptor: "sender-check",
			src: "/images/news/check-suspicious-message-before-acting-sender-check.webp",
			alt: "A person checking a suspicious text beside a printed checklist.",
			width: 1152,
			height: 768,
			placeholder: true,
		});
		expect(images[0]).not.toHaveProperty("caption");
		expect(images[1]).toMatchObject({
			_type: "image",
			slot: "inline-2",
			descriptor: "pause-before-sharing",
			width: 1152,
			height: 768,
			placeholder: true,
		});
		expect(result.summary.images).toBe(2);
		expect(
			result.entry.data.body.some(
				(block: { _type?: string }) => block._type === "block",
			),
		).toBe(true);
	});

	it("rejects malformed optional inline image blocks", () => {
		const badAlt = validRaw();
		(badAlt.body as Array<Record<string, unknown>>).splice(2, 0, {
			style: "image",
			slot: "inline-1",
			src: "/images/news/example.webp",
			alt: "AI generated image of a desk",
			width: 1152,
			height: 768,
		});
		expect(() => validateAndNormalizeArticle(badAlt, context())).toThrow(
			/alt text must describe the visible scene/,
		);

		const badSlot = validRaw();
		(badSlot.body as Array<Record<string, unknown>>).splice(2, 0, {
			style: "image",
			slot: "hero",
			src: "/images/news/example.webp",
			alt: "A desk with a printed checklist and a cup of tea.",
			width: 1152,
			height: 768,
		});
		expect(() => validateAndNormalizeArticle(badSlot, context())).toThrow(
			/inline-1 or inline-2/,
		);

		const missingAlt = validRaw();
		(missingAlt.body as Array<Record<string, unknown>>).splice(2, 0, {
			style: "image",
			slot: "inline-2",
			src: "/images/news/example.webp",
			alt: "",
			width: 1152,
			height: 768,
		});
		expect(() => validateAndNormalizeArticle(missingAlt, context())).toThrow(
			/needs alt text/,
		);
	});

	it("rejects duplicate slugs, wrong topics and more than one bullet list", () => {
		const duplicate = validRaw();
		duplicate.slug = "existing-article";
		expect(() => validateAndNormalizeArticle(duplicate, context())).toThrow(
			/already exists/,
		);

		const wrongTopic = validRaw();
		wrongTopic.topic = "guide";
		expect(() => validateAndNormalizeArticle(wrongTopic, context())).toThrow(
			/expected "safety-scams"/,
		);

		const twoLists = validRaw();
		twoLists.body.push(
			{ style: "normal", text: validRaw().body[2].text },
			{ style: "list-item", text: "First extra item." },
			{ style: "list-item", text: "Second extra item." },
			{ style: "list-item", text: "Third extra item." },
		);
		expect(() => validateAndNormalizeArticle(twoLists, context())).toThrow(
			/2 lists|max one bullet list/,
		);
	});

	it("rejects banned phrases and US spellings", () => {
		const banned = validRaw();
		banned.body[0].text = "In today's fast-paced world we can check messages.";
		expect(() => validateAndNormalizeArticle(banned, context())).toThrow(
			/banned phrase/,
		);

		const usSpelling = validRaw();
		usSpelling.body[0].text = "Check the color of the warning banner.";
		expect(() => validateAndNormalizeArticle(usSpelling, context())).toThrow(
			/US spelling/,
		);
	});

	it("builds Maxwell/OpenMind prompts with existing coverage", () => {
		const seed = {
			content: {
				news_posts: [
					{
						slug: "existing-article",
						data: { title: "An existing article", topic: "safety-scams" },
					},
				],
			},
		};
		const ledger = {
			articles: [
				{
					slug: "generated-one",
					title: "A generated article",
					topic: "guide",
					angle: "An existing generated angle",
				},
			],
		};
		const coverage = collectCoverage(seed, ledger);
		expect(coverage.usedSlugs.has("existing-article")).toBe(true);
		expect(coverage.usedSlugs.has("generated-one")).toBe(true);
		const messages = buildMessages({
			topic: "everyday-tools",
			date: "2026-12-17",
			suggestedAngle: pickSuggestedAngle("everyday-tools", coverage),
			coverage,
		});
		expect(messages[0].content).toContain("MAXWELL EDITORIAL RULES");
		expect(messages[0].content).toContain("at most ONE bullet list");
		expect(messages[1].content).toContain("Existing OpenMind articles to avoid");
		expect(messages[1].content).toContain("generated-one");
	});

	it("selects a least-covered topic and supports an override", () => {
		const seed = {
			content: {
				news_posts: [
					{ slug: "a", data: { topic: "safety-scams" } },
					{ slug: "b", data: { topic: "safety-scams" } },
					{ slug: "c", data: { topic: "everyday-tools" } },
				],
			},
		};
		expect(pickTopic(seed, { articles: [] }, "2026-12-17")).not.toBe(
			"safety-scams",
		);
		expect(pickTopic(seed, { articles: [] }, "2026-12-17", "guide")).toBe(
			"guide",
		);
		expect(() =>
			pickTopic(seed, { articles: [] }, "2026-12-17", "not-a-topic"),
		).toThrow(/--topic/);
	});


	it("retries 429 responses and falls back to the next free model", async () => {
		const calls: string[] = [];
		let firstModelAttempts = 0;
		const fetchImpl = async (_url: string, init: { body?: string }) => {
			const payload = JSON.parse(init.body ?? "{}");
			calls.push(payload.model);
			if (payload.model === "primary/free") {
				firstModelAttempts += 1;
				return new Response(
					JSON.stringify({ error: { message: "rate limited" } }),
					{ status: 429, headers: { "content-type": "application/json" } },
				);
			}
			return new Response(
				JSON.stringify({
					model: payload.model,
					choices: [{ message: { content: JSON.stringify(validRaw()) } }],
				}),
				{ status: 200, headers: { "content-type": "application/json" } },
			);
		};
		const result = await generateWithFallback({
			messages: [{ role: "user", content: "test" }],
			context: context(),
			apiKey: "test-key",
			env: {
				OPENROUTER_MODEL: "primary/free",
				OPENROUTER_MAX_ATTEMPTS: "2",
				OPENROUTER_MAX_MODELS: "3",
				OPENROUTER_RETRY_BASE_MS: "100",
			},
			fetchImpl: fetchImpl as never,
			sleepFn: async () => {},
			log: () => {},
		});
		expect(firstModelAttempts).toBe(2);
		expect(result.model).toBe("openrouter/free");
		expect(calls[0]).toBe("primary/free");
		expect(calls.at(-1)).toBe("openrouter/free");
	});

	it("defines free OpenRouter fallback candidates", () => {
		const models = modelCandidates({ OPENROUTER_MODEL: "" });
		expect(models[0]).toBe("openrouter/free");
		expect(models.some((model: string) => model.endsWith(":free"))).toBe(true);
		const custom = modelCandidates({
			OPENROUTER_MODEL: "my-first-model:free",
		});
		expect(custom[0]).toBe("my-first-model:free");
	});
});
