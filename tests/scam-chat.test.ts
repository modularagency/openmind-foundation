import { describe, expect, it } from "vitest";
import {
	SCAM_KB_REVIEWED_AT,
	SCAM_KB_SCHEMA_VERSION,
	SCAM_KB_VERSION,
	SCAM_KNOWLEDGE_BASE,
	sourceTrustRank,
} from "../src/data/scams/knowledge-base";
import {
	buildScamChatResponse,
	buildScamChatSystemPrompt,
	containsAlarmistLanguage,
	isSafePolishedSummary,
	parseScamChatPayload,
	retrieveKnowledge,
	SCAM_CHAT_INSTRUCTIONS_VERSION,
	SCAM_CHAT_MAX_MESSAGE_LENGTH,
	SCAM_CHAT_SYSTEM_INSTRUCTIONS,
} from "../src/lib/scam-chat";

const bannedFearLanguage = [
	"warning!!!",
	"you've been scammed",
	"you have been scammed",
	"hackers are stealing",
	"before it's too late",
	"act now",
	"you should have known",
	"gullible",
];

describe("scam knowledge base", () => {
	it("is versioned and every entry carries the required schema fields", () => {
		expect(SCAM_KB_VERSION).toMatch(/^\d{4}\.\d{2}\.\d{2}$/);
		expect(SCAM_KB_SCHEMA_VERSION).toBeTruthy();
		expect(SCAM_KB_REVIEWED_AT).toMatch(/^\d{4}-\d{2}-\d{2}$/);
		expect(SCAM_KNOWLEDGE_BASE.length).toBeGreaterThanOrEqual(10);
		expect(new Set(SCAM_KNOWLEDGE_BASE.map((entry) => entry.id)).size).toBe(
			SCAM_KNOWLEDGE_BASE.length,
		);

		for (const entry of SCAM_KNOWLEDGE_BASE) {
			expect(entry.source_org.length).toBeGreaterThan(3);
			expect(entry.jurisdiction.length).toBeGreaterThan(1);
			expect(entry.topic.length).toBeGreaterThan(5);
			expect(entry.summary.length).toBeGreaterThan(40);
			expect(Array.isArray(entry.action_steps)).toBe(true);
			expect(entry.action_steps.length).toBeGreaterThanOrEqual(2);
			for (const step of entry.action_steps) expect(step.length).toBeGreaterThan(10);
			expect(entry.official_url).toMatch(/^https:\/\//);
			expect(entry.effective_date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
			expect(entry.reviewed_at).toMatch(/^\d{4}-\d{2}-\d{2}$/);
			expect(entry.reviewed_at >= entry.effective_date).toBe(true);
			expect(entry.keywords.length).toBeGreaterThan(2);
		}
	});

	it("includes trusted advisory sources across police, NCSC, Google and consumer trusts", () => {
		const organisations = SCAM_KNOWLEDGE_BASE.map((entry) => entry.source_org).join(" | ");
		expect(organisations).toMatch(/Police Scotland.*Report Fraud/i);
		expect(organisations).toMatch(/National Cyber Security Centre/i);
		expect(organisations).toMatch(/Google/i);
		expect(organisations).toMatch(/Age UK/i);
		expect(organisations).toMatch(/Citizens Advice/i);
	});

	it("keeps fear-based or shaming language out of public guidance copy", () => {
		for (const entry of SCAM_KNOWLEDGE_BASE) {
			const publicCopy = [
				entry.source_org,
				entry.jurisdiction,
				entry.topic,
				entry.summary,
				...entry.action_steps,
			]
				.join(" ")
				.toLowerCase();
			for (const phrase of bannedFearLanguage) {
				expect(publicCopy).not.toContain(phrase);
			}
		}
	});

	it("ranks trusted advisory sources ahead of unknown sources", () => {
		expect(sourceTrustRank("Police Scotland / Report Fraud")).toBeGreaterThan(
			sourceTrustRank("Google Safety / Gmail Help"),
		);
		expect(sourceTrustRank("National Cyber Security Centre")).toBeGreaterThan(
			sourceTrustRank("Citizens Advice"),
		);
		expect(sourceTrustRank("Age UK")).toBeGreaterThan(sourceTrustRank("Some random blog"));
	});
});

describe("scam chat retrieval", () => {
	it("routes quick-prompt messages to their advisory entries", () => {
		const cases: Array<[string, string]> = [
			["They're contacting me right now and I'm not sure if it is genuine.", "live-contact-now"],
			["I received a bank text asking me to confirm something.", "bank-safe-account"],
			["I received a delivery fee text with a link.", "delivery-parcel"],
			["I had an HMRC call about tax or a refund.", "hmrc-government"],
			["I received a strange link in a message.", "phishing-links"],
			["A tech support pop-up appeared on my computer.", "tech-support-remote"],
			["Someone asked me to install remote access software.", "tech-support-remote"],
		];
		for (const [query, expected] of cases) {
			const result = retrieveKnowledge(query);
			expect(result, query).not.toBeNull();
			expect(result?.entry.id, query).toBe(expected);
		}
	});

	it("chooses the better-matching trusted advisory for Google account alerts", () => {
		const result = retrieveKnowledge(
			"My Google account has been suspended and I got an email with a link",
		);
		expect(result?.entry.id).toBe("google-account-guidance");
		expect(result?.entry.source_org).toMatch(/Google/);
		expect(result?.alternatives.some((item) => item.entry.id === "phishing-links")).toBe(true);
	});

	it("returns no match for an unrelated novel situation", () => {
		expect(retrieveKnowledge("My drone is beaming messages into my kettle")).toBeNull();
	});
});

describe("buildScamChatResponse", () => {
	it("returns grounded guidance with source attribution and review dates", () => {
		const response = buildScamChatResponse("I received a bank text asking me to confirm something.");
		expect(response.version).toBe(SCAM_KB_VERSION);
		expect(response.schema_version).toBe(SCAM_KB_SCHEMA_VERSION);
		expect(response.status).toBe("grounded");
		expect(response.match.entry_id).toBe("bank-safe-account");
		expect(response.guidance.source?.source_org).toMatch(/Police Scotland|Report Fraud/);
		expect(response.guidance.source?.official_url).toMatch(/^https:\/\//);
		expect(response.guidance.source?.reviewed_at).toMatch(/^\d{4}-\d{2}-\d{2}$/);
		expect(response.guidance.source?.effective_date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
		expect(response.sources).toHaveLength(1);
		expect(response.guidance.action_steps.length).toBeGreaterThanOrEqual(2);
		expect(response.guidance.action_steps[0].toLowerCase()).toContain("end the call");
		expect(response.instructions_version).toBe(SCAM_CHAT_INSTRUCTIONS_VERSION);
		expect(response.composer).toBe("kb");
	});

	it("falls back safely when no KB entry covers a novel scam", () => {
		const response = buildScamChatResponse("My drone is beaming messages into my kettle");
		expect(response.status).toBe("fallback");
		expect(response.match.entry_id).toBeNull();
		expect(response.guidance.source).toBeNull();
		expect(response.guidance.topic.toLowerCase()).toContain("general safe steps");
		expect(response.guidance.action_steps.join(" ").toLowerCase()).toContain("pause");
		expect(response.sources.length).toBeGreaterThanOrEqual(1);
		expect(response.sources[0].official_url).toMatch(/^https:\/\//);
	});

	it("puts financial loss escalation first and names UK reporting routes", () => {
		const response = buildScamChatResponse(
			"I already paid them by bank transfer and the money has gone",
		);
		expect(response.status).toBe("grounded");
		expect(response.guidance.escalation_active).toBe(true);
		expect(response.guidance.escalation_reasons).toContain("financial-loss");
		const escalation = response.guidance.escalation_steps.join(" ");
		expect(escalation).toContain("159");
		expect(escalation).toContain("0300 123 2040");
		expect(escalation).toContain("Police Scotland on 101");
		expect(response.guidance.escalation_steps[0]).toContain("stop the payment");
	});

	it("puts coercion and safety escalation first when someone is threatened", () => {
		const response = buildScamChatResponse(
			"Someone is threatening to share my private photos unless I pay",
		);
		expect(response.match.entry_id).toBe("sextortion-coercion");
		expect(response.guidance.escalation_active).toBe(true);
		expect(response.guidance.escalation_reasons).toContain("coercion");
		const escalation = response.guidance.escalation_steps.join(" ");
		expect(escalation).toContain("999");
		expect(escalation).toContain("Samaritans");
		expect(response.guidance.escalation_steps[0]).toContain("immediate danger");
	});

	it("redacts card numbers, passwords and one-time codes before echoing input", () => {
		const response = buildScamChatResponse(
			"My card is 4111 1111 1111 1111 and my password is hunter2, code 123456",
		);
		expect(response.sensitive_redacted).toBe(true);
		expect(response.received_message).not.toContain("4111");
		expect(response.received_message).not.toContain("hunter2");
		expect(response.received_message).not.toContain("123456");
		expect(response.received_message).toContain("[removed]");
	});

	it("keeps generated guidance free of alarmist language", () => {
		for (const query of [
			"I received a bank text asking me to confirm something.",
			"My drone is beaming messages into my kettle",
			"Someone is threatening to share my private photos unless I pay",
		]) {
			const response = buildScamChatResponse(query);
			const text = [
				response.guidance.topic,
				response.guidance.summary,
				...response.guidance.action_steps,
				...response.guidance.escalation_steps,
			].join(" ");
			expect(containsAlarmistLanguage(text)).toBe(false);
			expect(isSafePolishedSummary(response.guidance.summary)).toBe(true);
		}
	});
});

describe("scam chat system instructions and validation", () => {
	it("encodes calm, non-shaming, containment-first and escalation rules", () => {
		expect(SCAM_CHAT_SYSTEM_INSTRUCTIONS).toContain("calm, measured and respectful");
		expect(SCAM_CHAT_SYSTEM_INSTRUCTIONS).toContain("Never shame");
		expect(SCAM_CHAT_SYSTEM_INSTRUCTIONS.toLowerCase()).toContain(
			"immediate containment steps first",
		);
		expect(SCAM_CHAT_SYSTEM_INSTRUCTIONS).toContain("concise plain-English paragraphs");
		expect(SCAM_CHAT_SYSTEM_INSTRUCTIONS).toContain("alarmist");
		expect(SCAM_CHAT_SYSTEM_INSTRUCTIONS).toContain("active financial loss");
		expect(SCAM_CHAT_SYSTEM_INSTRUCTIONS).toContain("Report Fraud on 0300 123 2040");
		expect(SCAM_CHAT_SYSTEM_INSTRUCTIONS).toContain("Police Scotland on 101");
	});

	it("builds a grounded prompt from a retrieved response", () => {
		const response = buildScamChatResponse("I received a delivery fee text with a link.");
		const prompt = buildScamChatSystemPrompt(response);
		expect(prompt).toContain(SCAM_CHAT_SYSTEM_INSTRUCTIONS);
		expect(prompt).toContain(response.version);
		expect(prompt).toContain("Citizens Advice");
		expect(prompt).toContain(response.guidance.action_steps[0]);
	});

	it("validates chat payloads and rejects empty or oversized messages", () => {
		expect(parseScamChatPayload(null)).toEqual({ ok: false, error: "invalid-payload" });
		expect(parseScamChatPayload({ message: "   " })).toEqual({
			ok: false,
			error: "missing-message",
		});
		expect(parseScamChatPayload({ message: "a".repeat(SCAM_CHAT_MAX_MESSAGE_LENGTH + 1) })).toEqual({
			ok: false,
			error: "message-too-long",
		});
		expect(parseScamChatPayload({ message: "  bank text  " })).toEqual({
			ok: true,
			message: "bank text",
		});
	});

	it("rejects alarmist or markdown-heavy polished summaries", () => {
		expect(isSafePolishedSummary("This is calm plain guidance that explains the next step clearly for you.")).toBe(true);
		expect(isSafePolishedSummary("URGENT: you have been scammed and must act now before it is too late.")).toBe(false);
		expect(isSafePolishedSummary("# Heading\n- A list item that is far too structural for the guidance.")).toBe(false);
	});
});
