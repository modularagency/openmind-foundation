import {
	SCAM_KB_REVIEWED_AT,
	SCAM_KB_SCHEMA_VERSION,
	SCAM_KB_VERSION,
	SCAM_KNOWLEDGE_BASE,
	getKnowledgeEntry,
	sourceTrustRank,
	type ScamKnowledgeEntry,
} from "../data/scams/knowledge-base";
import { detectSensitive, redactSensitive } from "./scam-triage";

export const SCAM_CHAT_MAX_MESSAGE_LENGTH = 1200;
export const SCAM_CHAT_INSTRUCTIONS_VERSION = "1.0";

export type EscalationReason = "financial-loss" | "coercion";

export interface ScamChatSource {
	source_org: string;
	jurisdiction: string;
	topic: string;
	official_url: string;
	effective_date: string;
	reviewed_at: string;
}

export interface ScamChatGuidance {
	topic: string;
	summary: string;
	action_steps: string[];
	escalation_title: string;
	escalation_active: boolean;
	escalation_reasons: EscalationReason[];
	escalation_steps: string[];
	source: ScamChatSource | null;
}

export interface ScamChatResponse {
	version: string;
	schema_version: string;
	status: "grounded" | "fallback";
	received_message: string;
	sensitive_redacted: boolean;
	match: {
		entry_id: string | null;
		matched_keywords: string[];
		score: number;
	};
	guidance: ScamChatGuidance;
	sources: ScamChatSource[];
	instructions_version: string;
	composer: "kb" | "kb+llm";
}

export interface RetrievalResult {
	entry: ScamKnowledgeEntry;
	score: number;
	keyword_score: number;
	trust_rank: number;
	matched_keywords: string[];
	alternatives: Array<{ entry: ScamKnowledgeEntry; score: number }>;
}

/**
 * System instructions for any model-assisted wording pass. The deterministic
 * composer below follows the same rules, so the endpoint remains grounded and
 * available when no model provider is configured.
 */
export const SCAM_CHAT_SYSTEM_INSTRUCTIONS = [
	"You are the OpenMind™ Foundation scam triage assistant.",
	"Be calm, measured and respectful. Never shame, blame or mock the person asking for help. Anyone can be targeted by a scam.",
	"Lead with immediate containment steps first: stop contact, do not send money or share codes, and verify through a route the person starts themselves.",
	"Use concise plain-English paragraphs and British English. Avoid jargon, headings, markdown and bullet lists.",
	"Never use alarmist, urgent or fear-based language. Do not say 'you have been scammed', 'act now', 'warning' or 'before it is too late'. Say what pattern the situation matches and what can be checked.",
	"Use only the supplied knowledge-base entry, its action steps and its trusted source. Never invent prices, phone numbers, deadlines, statistics or guarantees.",
	"For active financial loss, a payment in progress, a courier at the door, threats, blackmail or coercion, make the escalation path explicit: bank on 159 or the number on the back of the card, 999 if someone is in immediate danger, Report Fraud on 0300 123 2040, and Police Scotland on 101 in Scotland.",
	"Remind the person not to share passwords, PINs or one-time codes.",
	"If no knowledge-base entry matches, say plainly that this is general guidance rather than a specific diagnosis, and give safe verification steps only.",
].join("\n");

const ALARMIST_PATTERNS = [
	/warning!+/i,
	/\burgent\b/i,
	/you(?:'ve| have) been scammed/i,
	/hackers are stealing/i,
	/before it(?:'s| is) too late/i,
	/\bact now\b/i,
	/you should have known/i,
	/\bgullible\b/i,
	/\bfall for\b/i,
];

export function containsAlarmistLanguage(text: string): boolean {
	return ALARMIST_PATTERNS.some((pattern) => pattern.test(text));
}

export function buildScamChatSystemPrompt(response: ScamChatResponse): string {
	const guidance = response.guidance;
	const source = guidance.source
		? `${guidance.source.source_org} (${guidance.source.official_url}), reviewed ${guidance.source.reviewed_at}`
		: "No specific KB entry matched. Use safe fallback guidance only.";
	return [
		SCAM_CHAT_SYSTEM_INSTRUCTIONS,
		"",
		`Knowledge-base version: ${response.version} (schema ${response.schema_version})`,
		`Status: ${response.status}`,
		`Topic: ${guidance.topic}`,
		`Summary: ${guidance.summary}`,
		`Action steps: ${guidance.action_steps.join(" | ")}`,
		`Escalation active: ${guidance.escalation_active ? "yes" : "no"}`,
		`Escalation steps: ${guidance.escalation_steps.join(" | ")}`,
		`Source: ${source}`,
	].join("\n");
}

export function isSafePolishedSummary(text: string): boolean {
	const trimmed = text.trim();
	if (trimmed.length < 40 || trimmed.length > 700) return false;
	if (containsAlarmistLanguage(trimmed)) return false;
	if (/^[#>*\-\d]+\s/m.test(trimmed)) return false;
	if (/<\/?[a-z][^>]*>/i.test(trimmed)) return false;
	return true;
}

export type ScamChatPayloadError =
	| "invalid-payload"
	| "missing-message"
	| "message-too-long";

export function parseScamChatPayload(
	payload: unknown,
): { ok: true; message: string } | { ok: false; error: ScamChatPayloadError } {
	if (!payload || typeof payload !== "object") {
		return { ok: false, error: "invalid-payload" };
	}
	const raw = (payload as { message?: unknown }).message;
	if (typeof raw !== "string" || raw.trim().length === 0) {
		return { ok: false, error: "missing-message" };
	}
	const message = raw.trim();
	if (message.length > SCAM_CHAT_MAX_MESSAGE_LENGTH) {
		return { ok: false, error: "message-too-long" };
	}
	return { ok: true, message };
}

export function redactScamChatMessage(text: string): string {
	return redactSensitive(text)
		.replace(/\b(my\s+)?(password|passcode|pin)\s+(is|was)\s+\S+/gi, "$1$2 $3 [removed]")
		.replace(/\b(?:cvv|cvc|security code)\s*(?:is|was|:|=)?\s*\d{3,4}\b/gi, "[removed]");
}

function normalise(text: string): string {
	return text
		.toLowerCase()
		.replace(/[’‘`]/g, "'")
		.replace(/[^a-z0-9'\s-]/g, " ")
		.replace(/\s+/g, " ")
		.trim();
}

function tokenSet(text: string): string[] {
	return normalise(text).split(" ").filter(Boolean);
}

function matchesKeyword(normalisedQuery: string, queryTokens: string[], keyword: string): boolean {
	const term = normalise(keyword);
	if (!term) return false;
	if (term.includes(" ")) {
		const padded = ` ${normalisedQuery} `;
		if (padded.includes(` ${term} `)) return true;
		// Allow a possessive or plural ending on the final word.
		return padded.includes(` ${term}s `) || padded.includes(` ${term}'s `);
	}
	if (term.length <= 3) return queryTokens.includes(term);
	return queryTokens.some((token) => token === term || token.startsWith(term));
}

function keywordWeight(keyword: string): number {
	const words = normalise(keyword).split(" ").filter(Boolean);
	if (words.length >= 3) return 6;
	if (words.length === 2) return 4;
	return 2;
}

/**
 * Retrieval hook used by the chat endpoint. It is deterministic and entirely
 * compiled into the bundle: no live scraping or network lookup happens here.
 */
export function retrieveKnowledge(query: string): RetrievalResult | null {
	const normalisedQuery = normalise(query);
	if (!normalisedQuery) return null;
	const queryTokens = tokenSet(query);

	const scored: Array<{
		entry: ScamKnowledgeEntry;
		keyword_score: number;
		trust_rank: number;
		score: number;
		matched_keywords: string[];
	}> = [];

	for (const entry of SCAM_KNOWLEDGE_BASE) {
		const matched = entry.keywords.filter((keyword) =>
			matchesKeyword(normalisedQuery, queryTokens, keyword),
		);
		if (matched.length === 0) continue;
		const keywordScore = matched.reduce((total, keyword) => total + keywordWeight(keyword), 0);
		const trustRank = sourceTrustRank(entry.source_org);
		scored.push({
			entry,
			keyword_score: keywordScore,
			trust_rank: trustRank,
			score: keywordScore * 10 + trustRank,
			matched_keywords: matched,
		});
	}

	if (scored.length === 0) return null;

	scored.sort(
		(a, b) =>
			b.score - a.score ||
			b.trust_rank - a.trust_rank ||
			b.entry.reviewed_at.localeCompare(a.entry.reviewed_at) ||
			a.entry.id.localeCompare(b.entry.id),
	);

	const best = scored[0];
	if (best.keyword_score < 2) return null;

	return {
		entry: best.entry,
		score: best.score,
		keyword_score: best.keyword_score,
		trust_rank: best.trust_rank,
		matched_keywords: best.matched_keywords,
		alternatives: scored.slice(1, 4).map((item) => ({
			entry: item.entry,
			score: item.score,
		})),
	};
}

const FINANCIAL_LOSS_PATTERN =
	/\b(already paid|i paid|paid them|paid the fee|sent money|sent the money|transferred money|i transferred|made a transfer|bank transfer|money (?:has )?(?:gone|left)|lost money|just paid|gave them money|gave my card|gift card|gift cards|crypto|stop (?:the )?payment|payment (?:is )?moving)\b/i;

const COERCION_PATTERN =
	/\b(threat|threats|threatening|threatened|blackmail|sextort\w*|coerc\w*|forcing me|pressuring me|pressure me|scared|afraid|unsafe|in danger|keep (?:it|this) secret|don'?t tell|do not tell|won'?t let me|someone is (?:at|outside)|at my door|waiting outside|courier is (?:on|coming)|courier (?:is )?on (?:the )?way|harm me|hurt me)\b/i;

const ESCALATION_STEPS: Record<EscalationReason | "report", string> = {
	"financial-loss":
		"If money has just left your account, call your bank now on 159 or the number on the back of your card. Ask them to stop the payment and speak to the fraud team.",
	coercion:
		"If you feel threatened, blackmailed or pressured, or someone is at your door, call 999 if you are in immediate danger. Tell someone you trust, and remember Samaritans is available on 116 123 if you need emotional support.",
	report:
		"Report what happened to Report Fraud on 0300 123 2040 or at reportfraud.police.uk. In Scotland you can also call Police Scotland on 101.",
};

export function detectEscalationReasons(
	text: string,
	entry?: ScamKnowledgeEntry,
): EscalationReason[] {
	const reasons = new Set<EscalationReason>();
	if (FINANCIAL_LOSS_PATTERN.test(text)) reasons.add("financial-loss");
	if (COERCION_PATTERN.test(text)) reasons.add("coercion");
	for (const trigger of entry?.escalation_triggers ?? []) reasons.add(trigger);
	return [...reasons];
}

function toSource(entry: ScamKnowledgeEntry): ScamChatSource {
	return {
		source_org: entry.source_org,
		jurisdiction: entry.jurisdiction,
		topic: entry.topic,
		official_url: entry.official_url,
		effective_date: entry.effective_date,
		reviewed_at: entry.reviewed_at,
	};
}

function buildEscalation(
	text: string,
	entry?: ScamKnowledgeEntry,
): Pick<
	ScamChatGuidance,
	"escalation_title" | "escalation_active" | "escalation_reasons" | "escalation_steps"
> {
	const reasons = detectEscalationReasons(text, entry);
	const active = reasons.length > 0;
	// Keep the full escalation path visible even when the immediate query is
	// not active, ordered so the most relevant step comes first.
	const coercionFirst = reasons.includes("coercion") && !reasons.includes("financial-loss");
	const steps: string[] = coercionFirst
		? [ESCALATION_STEPS.coercion, ESCALATION_STEPS["financial-loss"], ESCALATION_STEPS.report]
		: [ESCALATION_STEPS["financial-loss"], ESCALATION_STEPS.coercion, ESCALATION_STEPS.report];
	return {
		escalation_title: active ? "If you are losing money or feel unsafe, act on this first" : "If money starts moving or you feel pressured",
		escalation_active: active,
		escalation_reasons: reasons,
		escalation_steps: steps,
	};
}

const FALLBACK_ACTION_STEPS = [
	"Pause before sending money, sharing a password or one-time code, clicking a link or installing anything.",
	"End the contact. You do not need to explain or justify it.",
	"Check the organisation or person through a phone number, app or website you already use, not the details in the message.",
	"Ask someone you trust or contact one of the trusted organisations below before you act.",
	"If money has moved or you feel threatened, use the escalation steps here now.",
];

function fallbackSources(): ScamChatSource[] {
	return ["phishing-links", "scam-recovery"]
		.map((id) => getKnowledgeEntry(id))
		.filter((entry): entry is ScamKnowledgeEntry => Boolean(entry))
		.map(toSource);
}

export function buildScamChatResponse(rawMessage: string): ScamChatResponse {
	const trimmed = rawMessage.trim();
	const sensitiveRedacted = detectSensitive(trimmed).length > 0;
	const redacted = redactScamChatMessage(trimmed);
	const retrieval = retrieveKnowledge(redacted);

	if (!retrieval) {
		const escalation = buildEscalation(redacted);
		return {
			version: SCAM_KB_VERSION,
			schema_version: SCAM_KB_SCHEMA_VERSION,
			status: "fallback",
			received_message: redacted,
			sensitive_redacted: sensitiveRedacted,
			match: {
				entry_id: null,
				matched_keywords: [],
				score: 0,
			},
			guidance: {
				topic: "General safe steps for an unfamiliar situation",
				summary:
					"I do not have a specific advisory entry that matches this closely enough, so this is general guidance rather than a diagnosis. Pause and check through a route you started yourself.",
				action_steps: FALLBACK_ACTION_STEPS,
				...escalation,
				source: null,
			},
			sources: fallbackSources(),
			instructions_version: SCAM_CHAT_INSTRUCTIONS_VERSION,
			composer: "kb",
		};
	}

	const entry = retrieval.entry;
	const escalation = buildEscalation(redacted, entry);
	return {
		version: SCAM_KB_VERSION,
		schema_version: SCAM_KB_SCHEMA_VERSION,
		status: "grounded",
		received_message: redacted,
		sensitive_redacted: sensitiveRedacted,
		match: {
			entry_id: entry.id,
			matched_keywords: retrieval.matched_keywords,
			score: retrieval.score,
		},
		guidance: {
			topic: entry.topic,
			summary: entry.summary,
			action_steps: entry.action_steps,
			...escalation,
			source: toSource(entry),
		},
		sources: [toSource(entry)],
		instructions_version: SCAM_CHAT_INSTRUCTIONS_VERSION,
		composer: "kb",
	};
}

export const SCAM_KB_META = {
	version: SCAM_KB_VERSION,
	schema_version: SCAM_KB_SCHEMA_VERSION,
	reviewed_at: SCAM_KB_REVIEWED_AT,
	entry_count: SCAM_KNOWLEDGE_BASE.length,
} as const;
