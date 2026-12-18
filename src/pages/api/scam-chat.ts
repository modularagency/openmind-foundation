import type { APIRoute } from "astro";
import {
	buildScamChatResponse,
	buildScamChatSystemPrompt,
	isSafePolishedSummary,
	parseScamChatPayload,
	type ScamChatResponse,
} from "../../lib/scam-chat";
import { mergeEnv } from "../../lib/payments";
import { workerBindings } from "../../lib/worker-env";

export const prerender = false;

const DEFAULT_ENDPOINT = "https://api.openai.com/v1/chat/completions";
const DEFAULT_MODEL = "gpt-4o-mini";

const json = (body: unknown, status = 200) =>
	new Response(JSON.stringify(body), {
		status,
		headers: {
			"Content-Type": "application/json",
			"Cache-Control": "no-store",
		},
	});

async function polishSummary(
	response: ScamChatResponse,
	apiKey: string,
	env: Record<string, string | undefined>,
): Promise<string | null> {
	const endpoint = env.CHAT_API_URL ?? DEFAULT_ENDPOINT;
	const signal =
		typeof AbortSignal !== "undefined" && "timeout" in AbortSignal
			? AbortSignal.timeout(7_000)
			: undefined;

	const providerResponse = await fetch(endpoint, {
		method: "POST",
		headers: {
			Authorization: `Bearer ${apiKey}`,
			"Content-Type": "application/json",
		},
		body: JSON.stringify({
			model: env.CHAT_MODEL ?? DEFAULT_MODEL,
			messages: [
				{ role: "system", content: buildScamChatSystemPrompt(response) },
				{
					role: "user",
					content:
						"Rewrite the summary in at most 70 words of calm British English. Keep the same facts, do not add advice, phone numbers or links, and return only the paragraph.",
				},
			],
			temperature: 0.2,
			max_tokens: 180,
		}),
		signal,
	});

	if (!providerResponse.ok) {
		throw new Error(`provider responded ${providerResponse.status}`);
	}

	const data = (await providerResponse.json()) as {
		choices?: Array<{ message?: { content?: unknown } }>;
	};
	const reply = data.choices?.[0]?.message?.content;
	if (typeof reply !== "string") return null;
	const trimmed = reply.trim();
	if (!isSafePolishedSummary(trimmed)) return null;
	if (trimmed.split(/\s+/).length > 80) return null;
	return trimmed;
}

export const POST: APIRoute = async ({ request }) => {
	let payload: unknown;
	try {
		payload = await request.json();
	} catch {
		return json({ error: "invalid-json" }, 400);
	}

	const parsed = parseScamChatPayload(payload);
	if (!parsed.ok) {
		return json({ error: parsed.error }, 400);
	}

	const response = buildScamChatResponse(parsed.message);

	// The grounded KB response is always complete. A provider is only asked to
	// polish the summary when explicitly enabled, and a failed or alarmist reply
	// is discarded in favour of the deterministic KB copy.
	const env = mergeEnv(workerBindings) as unknown as Record<
		string,
		string | undefined
	>;
	const apiKey = env.CHAT_API_KEY ?? env.OPENAI_API_KEY;
	const llmEnabled = env.SCAM_CHAT_LLM === "1" || env.SCAM_CHAT_LLM === "true";

	if (llmEnabled && apiKey && response.status === "grounded") {
		try {
			const polished = await polishSummary(response, apiKey, env);
			if (polished) {
				response.guidance.summary = polished;
				response.composer = "kb+llm";
			}
		} catch (error) {
			console.error("[scam-chat] wording pass failed; using grounded copy", error);
		}
	}

	return json(response);
};
