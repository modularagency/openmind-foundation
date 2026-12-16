import { describe, expect, it } from "vitest";
import {
	computeTier,
	detectSensitive,
	evaluateTriage,
	redactSensitive,
	resolveBranch,
	TIER_LABELS,
	type TriageAnswers,
} from "../src/lib/scam-triage";

const base: TriageAnswers = {
	contact: "unsure",
	claimed: "unsure",
	pressures: ["none"],
	request: "unsure",
	initiation: "unexpected",
	already: "nothing",
	context: ["none"],
};

const banned = [
	"WARNING!!!",
	"URGENT",
	"you've been SCAMMED",
	"hackers are stealing",
	"before it's too late",
	"act now",
	"you should have known",
	"fall for",
	"gullible",
];

const fixtures: Array<{
	name: string;
	answers: Partial<TriageAnswers>;
	branch: string;
	contacts: string[];
}> = [
	{
		name: "Hi Mum voice-note description",
		answers: { contact: "phone", claimed: "family-friend", pressures: ["dont-tell-family"], request: "money-transfer", initiation: "unexpected" },
		branch: "voice-clone-family",
		contacts: ["bank-card-number", "stop-scams-159", "report-fraud"],
	},
	{
		name: "safe-account caller",
		answers: { contact: "phone", claimed: "bank", pressures: ["dont-call-bank", "act-today"], request: "money-transfer", initiation: "unexpected" },
		branch: "safe-account-courier",
		contacts: ["bank-card-number", "stop-scams-159", "emergency-999", "report-fraud"],
	},
	{
		name: "deepfake video call",
		answers: { contact: "video-call", claimed: "employer-job", pressures: ["act-today"], request: "money-transfer", initiation: "unexpected", context: ["video-call"] },
		branch: "deepfake-video",
		contacts: ["bank-card-number", "stop-scams-159"],
	},
	{
		name: "task scam",
		answers: { contact: "whatsapp", claimed: "employer-job", pressures: ["special-opportunity"], request: "simple-tasks", initiation: "unexpected", context: ["easy-tasks"] },
		branch: "task-scam",
		contacts: ["report-fraud", "platform-report"],
	},
	{
		name: "sextortion message",
		answers: { contact: "email", claimed: "no-one", pressures: ["deadline"], request: "intimate-images", initiation: "unexpected", already: "intimate-threat", context: ["intimate-threat"] },
		branch: "sextortion",
		contacts: ["iwf-report-remove", "stop-ncii", "samaritans"],
	},
	{
		name: "HMRC refund text",
		answers: { contact: "text", claimed: "police-hmrc-council", pressures: ["deadline"], request: "card-details", initiation: "unexpected" },
		branch: "high-urgency-impersonation",
		contacts: ["phishing-report-email", "scam-texts-7726", "report-fraud"],
	},
	{
		name: "parking QR code",
		answers: { contact: "qr-code", claimed: "company-unknown", pressures: ["act-today"], request: "qr-scan", initiation: "unexpected" },
		branch: "high-urgency-impersonation",
		contacts: ["bank-card-number", "report-fraud"],
	},
	{
		name: "recovery-agent email",
		answers: { contact: "email", claimed: "company-unknown", pressures: ["special-opportunity"], request: "money-transfer", initiation: "unexpected" },
		branch: "high-urgency-impersonation",
		contacts: ["bank-card-number", "report-fraud"],
	},
	{
		name: "hacked WhatsApp code request",
		answers: { contact: "whatsapp", claimed: "family-friend", pressures: ["act-today"], request: "code", initiation: "unexpected" },
		branch: "code-hijack",
		contacts: ["platform-report", "report-fraud"],
	},
	{
		name: "marketplace transfer deal",
		answers: { contact: "social", claimed: "company-unknown", pressures: ["deadline"], request: "money-transfer", initiation: "unexpected" },
		branch: "high-urgency-impersonation",
		contacts: ["bank-card-number", "stop-scams-159"],
	},
	{
		name: "legitimate-but-cautious",
		answers: { contact: "email", claimed: "company-known", pressures: ["none"], request: "nothing", initiation: "i-contacted", already: "nothing" },
		branch: "legitimate-cautious",
		contacts: ["bank-card-number", "report-fraud"],
	},
	{
		name: "courier fraud in progress",
		answers: { contact: "phone", claimed: "bank", pressures: ["act-today"], request: "money-transfer", initiation: "unexpected", already: "courier", context: ["courier-enroute"] },
		branch: "courier-emergency",
		contacts: ["emergency-999", "report-fraud"],
	},
	{
		name: "already paid by bank transfer",
		answers: { contact: "phone", claimed: "bank", pressures: ["act-today"], request: "money-transfer", initiation: "unexpected", already: "paid-bank" },
		branch: "app-fraud",
		contacts: ["bank-card-number", "financial-ombudsman", "report-fraud"],
	},
	{
		name: "already paid by card",
		answers: { contact: "website-app", claimed: "company-unknown", pressures: ["deadline"], request: "card-details", initiation: "i-contacted", already: "paid-card" },
		branch: "card-payment",
		contacts: ["bank-card-number", "financial-ombudsman"],
	},
	{
		name: "already shared login",
		answers: { contact: "email", claimed: "company-known", pressures: ["deadline"], request: "bank-login", initiation: "unexpected", already: "shared-login" },
		branch: "shared-login",
		contacts: ["bank-card-number", "report-fraud"],
	},
	{
		name: "installed remote software",
		answers: { contact: "phone", claimed: "company-known", pressures: ["act-today"], request: "remote-access", initiation: "unexpected", already: "installed" },
		branch: "installed-software",
		contacts: ["bank-card-number", "report-fraud"],
	},
	{
		name: "shared personal documents",
		answers: { contact: "email", claimed: "police-hmrc-council", pressures: ["deadline"], request: "documents", initiation: "unexpected", already: "shared-documents" },
		branch: "shared-documents",
		contacts: ["cifas", "credit-reports", "report-fraud"],
	},
	{
		name: "romance chat over weeks plus investment",
		answers: { contact: "social", claimed: "romantic", pressures: ["special-opportunity"], request: "investment", initiation: "unexpected", context: ["romance-weeks", "investment-mention"] },
		branch: "romance-investment",
		contacts: ["bank-card-number", "report-fraud", "fca-warning-list"],
	},
	{
		name: "celebrity investment advert",
		answers: { contact: "social", claimed: "celebrity", pressures: ["special-opportunity"], request: "investment", initiation: "unexpected", context: ["investment-mention"] },
		branch: "investment",
		contacts: ["fca-firm-checker", "fca-warning-list"],
	},
	{
		name: "clicked a link only",
		answers: { contact: "text", claimed: "company-unknown", pressures: ["deadline"], request: "card-details", initiation: "unexpected", already: "clicked" },
		branch: "clicked-link",
		contacts: ["report-fraud", "bank-card-number"],
	},
];

describe("scam triage golden fixtures", () => {
	for (const fixture of fixtures) {
		it(`${fixture.name} → ${fixture.branch}`, () => {
			const result = evaluateTriage({ ...base, ...fixture.answers });
			expect(result.branch).toBe(fixture.branch);
			for (const contact of fixture.contacts) {
				expect(result.contacts).toContain(contact);
			}
			expect(result.oneStepNow.length).toBeGreaterThan(15);
			expect(Object.values(TIER_LABELS)).toContain(result.tierLabel);
			expect(result.sources.length).toBeGreaterThan(0);
			expect(result.lastReviewed).toBe("2026-12-16");
			const text = JSON.stringify(result);
			for (const phrase of banned) {
				const upperOnly = phrase === "URGENT" || phrase.includes("SCAMMED");
				expect(upperOnly ? text : text.toLowerCase()).not.toContain(upperOnly ? phrase : phrase.toLowerCase());
			}
		});
	}
});

describe("triage risk tiers", () => {
	it("keeps low-signal legitimate contact at none", () => {
		const answers = { ...base, ...fixtures[10].answers } as TriageAnswers;
		expect(computeTier(answers, resolveBranch(answers))).toBe("none");
	});

	it("returns strong for high-risk patterns", () => {
		const answers = { ...base, ...fixtures[1].answers } as TriageAnswers;
		expect(computeTier(answers, resolveBranch(answers))).toBe("strong");
	});

	it("never exposes a numeric score on the result", () => {
		const result = evaluateTriage({ ...base, ...fixtures[0].answers });
		expect(JSON.stringify(result)).not.toContain("score");
	});
});

describe("credential guardrail", () => {
	it("detects card numbers, passwords and codes", () => {
		expect(detectSensitive("my card 4111 1111 1111 1111")).toContain("card-number");
		expect(detectSensitive("password: hunter2")).toContain("password");
		expect(detectSensitive("verification code 482913")).toContain("code");
	});

	it("redacts sensitive values without echoing them", () => {
		const input = "password: hunter2 card 4111 1111 1111 1111 code 482913";
		const redacted = redactSensitive(input);
		expect(redacted).not.toContain("hunter2");
		expect(redacted).not.toContain("4111");
		expect(redacted).not.toContain("482913");
	});

	it("reports sensitive findings but never echoes them", () => {
		const result = evaluateTriage({ ...base, ...fixtures[6].answers, messageText: "Card 4111 1111 1111 1111 password: hunter2" });
		expect(result.sensitiveFindings).toContain("card-number");
		expect(JSON.stringify(result)).not.toContain("4111");
		expect(JSON.stringify(result)).not.toContain("hunter2");
	});
});
