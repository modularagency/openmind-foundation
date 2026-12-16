import type { APIRoute } from "astro";
import {
	buildKnowledge,
	fallbackReply,
	sanitiseArticle,
	sanitiseMessages,
	type ChatMessage,
} from "../../lib/chat-knowledge";
import { loadCourses } from "../../lib/content";
import { mergeEnv } from "../../lib/payments";
import { workerBindings } from "../../lib/worker-env";

export const prerender = false;

const DEFAULT_ENDPOINT = "https://api.openai.com/v1/chat/completions";
const DEFAULT_MODEL = "gpt-4o-mini";

const json = (body: unknown, status = 200) =>
	new Response(JSON.stringify(body), {
		status,
		headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
	});

export const POST: APIRoute = async ({ request }) => {
	let payload: unknown;
	try {
		payload = await request.json();
	} catch {
		return json({ error: "invalid JSON" }, 400);
	}

	const messages = sanitiseMessages(
		(payload as { messages?: unknown } | null)?.messages,
	);
	if (messages.length === 0) return json({ error: "no message" }, 400);
	const article = sanitiseArticle(
		(payload as { article?: unknown } | null)?.article,
	);

	const courses = await loadCourses();
	const lastUser =
		[...messages].reverse().find((message: ChatMessage) => message.role === "user")
			?.content ?? "";
	const fallback = fallbackReply(lastUser, courses, article);

	const env = mergeEnv(workerBindings);
	const apiKey = env.CHAT_API_KEY ?? env.OPENAI_API_KEY;

	// No provider configured: the site still answers FAQs in a friendly way.
	if (!apiKey) {
		return json({ ...fallback, source: "fallback" });
	}

	const system = [
		"You are Andromeda, a calm, friendly helper for OpenMind™ Foundation.",
		"You help nervous, first-time learners understand AI and online safety.",
		"Use plain British English, short sentences, and no jargon. Never condescend.",
		"Answer in at most 80 words. No markdown, no bullet lists, no emoji.",
		"Use only the site knowledge below. Never invent dates, venues, prices or people.",
		"Sessions are arranged on request; do not promise a specific date.",
		"If the question needs a person, or is legal, medical or financial advice, say so",
		"and point to hello@openmind.foundation or /book. Do not collect personal details.",
		"",
		...(article
			? [
					`The reader is currently reading the article "${article.title}" under the category "${article.category}".`,
					`Article summary: ${article.summary}`,
					"When they ask about this article, use only this summary and never invent details beyond it. If they need more detail, say you only have the summary and suggest re-reading the article. Explain any technical terms in plain English.",
					"",
				]
			: []),
		"Site knowledge:",
		buildKnowledge(courses),
	].join("\n");

	try {
		const endpoint = env.CHAT_API_URL ?? DEFAULT_ENDPOINT;
		const signal =
			typeof AbortSignal !== "undefined" && "timeout" in AbortSignal
				? AbortSignal.timeout(12_000)
				: undefined;

		const response = await fetch(endpoint, {
			method: "POST",
			headers: {
				Authorization: `Bearer ${apiKey}`,
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				model: env.CHAT_MODEL ?? DEFAULT_MODEL,
				messages: [{ role: "system", content: system }, ...messages],
				temperature: 0.4,
				max_tokens: 300,
			}),
			signal,
		});

		if (!response.ok) {
			throw new Error(`provider responded ${response.status}`);
		}

		const data = (await response.json()) as {
			choices?: Array<{ message?: { content?: unknown } }>;
		};
		const reply = data.choices?.[0]?.message?.content;

		if (typeof reply !== "string" || reply.trim().length === 0) {
			throw new Error("provider returned no text");
		}

		return json({ reply: reply.trim(), links: [], source: "llm" });
	} catch (error) {
		console.error("[chat] provider failed; using fallback", error);
		return json({ ...fallback, source: "fallback" });
	}
};
