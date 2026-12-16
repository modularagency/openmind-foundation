import { describe, expect, it } from "vitest";
import { SCAM_GLOSSARY, SCAM_RECORDS, SCAM_CATEGORIES, contacts, getRecoveryFlow, RECOVERY_FLOWS, ALL_SOURCES } from "../src/data/scams";
import { CALLBACK_SCRIPTS, BANK_SCRIPT, PRINT_SHEETS, SAFE_WORD_GUIDE } from "../src/data/scripts";

describe("scam library dataset", () => {
	it("contains all 23 required patterns across six categories", () => {
		expect(SCAM_RECORDS).toHaveLength(23);
		expect(SCAM_CATEGORIES).toHaveLength(6);
		expect(new Set(SCAM_RECORDS.map((record) => record.id)).size).toBe(23);
		expect(new Set(SCAM_RECORDS.map((record) => record.slug)).size).toBe(23);
	});

	it("every record has the complete schema and quoted example wording", () => {
		for (const record of SCAM_RECORDS) {
			expect(record.title.length).toBeGreaterThan(5);
			expect(record.aliases.length).toBeGreaterThan(0);
			expect(record.plainEnglishSummary.length).toBeGreaterThan(40);
			expect(record.howAiChangesIt.length).toBeGreaterThan(30);
			expect(record.commonTactics.length).toBeGreaterThan(1);
			expect(record.redFlagPhrases?.length).toBeGreaterThan(0);
			expect(record.calmSignals.length).toBeGreaterThan(1);
			expect(record.whatToDoStepByStep.length).toBeGreaterThan(1);
			expect(record.verificationScript.length).toBeGreaterThan(20);
			expect(record.ukSupportAndReporting.length).toBeGreaterThan(0);
			expect(record.sources.length).toBeGreaterThan(0);
			expect(record.lastReviewed).toMatch(/^\d{4}-\d{2}-\d{2}$/);
			for (const key of record.ukSupportAndReporting) {
				expect(contacts[key]).toBeDefined();
			}
			expect(getRecoveryFlow(record.recoveryPath).key).toBe(record.recoveryPath);
		}
	});

	it("covers required recurring scam types", () => {
		const ids = SCAM_RECORDS.map((r) => r.id);
		for (const required of [
			"ai-investment-celebrity-endorsements",
			"romance-investment-scams",
			"investment-recovery-scams",
			"pension-scams",
			"loan-fee-fraud",
			"voice-cloning-family-impersonation",
			"safe-account-courier-fraud",
			"deepfake-video-calls",
			"digital-arrest-scams",
			"whatsapp-six-digit-code-hijack",
			"sim-swap-mfa-fatigue",
			"tech-support-remote-access",
			"identity-theft-data-harvesting",
			"polished-ai-phishing",
			"job-task-money-mule",
			"sextortion-ai-intimate-images",
			"marketplace-purchase-scams",
			"ticket-holiday-scams",
			"rental-deposit-scams",
			"pet-scams",
			"charity-scams",
			"government-tax-rebate-scams",
			"fake-ai-apps-extensions",
		]) {
			expect(ids).toContain(required);
		}
	});

	it("contacts registry has verified tiers, dates and coherent URLs", () => {
		for (const [key, contact] of Object.entries(contacts)) {
			expect(key.length).toBeGreaterThan(2);
			expect(contact.label.length).toBeGreaterThan(2);
			expect([1, 2, 3, 4]).toContain(contact.tier);
			expect(contact.lastVerified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
			if (key !== "bank-card-number") expect(Boolean(contact.phone || contact.url || contact.email)).toBe(true);
			if (contact.url) expect(contact.url).toMatch(/^https:\/\//);
		}
	});

	it("covers all support and recovery contacts", () => {
		const keys = Object.keys(contacts);
		for (const key of ["emergency-999", "police-scotland-101", "stop-scams-159", "financial-ombudsman", "report-fraud", "scam-texts-7726", "phishing-report-email", "ico", "crimestoppers", "victim-support", "age-uk", "silver-line", "samaritans", "citizens-advice", "advice-direct-scotland", "moneyhelper-pensionwise", "cifas", "take-five", "friends-against-scams", "cyber-scotland", "iwf-report-remove", "stop-ncii"]) {
			expect(keys).toContain(key);
		}
	});

	it("sources registry has tiers and https URLs", () => {
		expect(ALL_SOURCES.length).toBeGreaterThan(20);
		for (const source of ALL_SOURCES) {
			expect([1, 2, 3, 4]).toContain(source.tier);
			expect(source.url).toMatch(/^https:\/\//);
		}
	});

	it("recovery flows cover required situations and end with support", () => {
		expect(RECOVERY_FLOWS.length).toBeGreaterThanOrEqual(9);
		for (const flow of RECOVERY_FLOWS) {
			expect(flow.firstStep.length).toBeGreaterThan(10);
			expect(flow.steps.length).toBeGreaterThan(1);
			expect(flow.contacts.length).toBeGreaterThan(0);
			expect(flow.support).toContain("victim-support");
			expect(flow.support).toContain("samaritans");
		}
		const app = getRecoveryFlow("app-fraud");
		expect(app.rights?.join(" ")).toContain("7 October 2024");
		expect(app.rights?.join(" ")).toContain("£85,000");
		expect(app.rights?.join(" ")).toContain("72 hours");
	});

	it("glossary explains all required terms", () => {
		expect(SCAM_GLOSSARY.length).toBeGreaterThanOrEqual(15);
		const terms = SCAM_GLOSSARY.map((entry) => entry.term.toLowerCase()).join(" ");
		for (const term of ["deepfake", "voice cloning", "spoofing", "caller id", "quishing", "smishing", "vishing", "passkey", "two-step verification", "app fraud", "chargeback", "section 75", "money mule", "safe word", "out-of-band verification"]) {
			expect(terms).toContain(term);
		}
	});

	it("verification scripts and printable sheets are present", () => {
		expect(BANK_SCRIPT.script).toContain("I have not shared any codes");
		expect(CALLBACK_SCRIPTS).toHaveLength(4);
		expect(SAFE_WORD_GUIDE.howToSet.length).toBeGreaterThan(2);
		expect(PRINT_SHEETS).toHaveLength(3);
	});

	it("banned fear language is absent from the public dataset", () => {
		const blob = JSON.stringify({ SCAM_RECORDS, RECOVERY_FLOWS, SCAM_GLOSSARY }).toLowerCase();
		for (const phrase of ["warning!!!", "you've been scammed", "hackers are stealing", "before it's too late", "act now", "you should have known", "gullible"]) {
			expect(blob).not.toContain(phrase);
		}
	});
});
