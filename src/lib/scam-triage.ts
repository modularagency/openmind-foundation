import { analyseMessage } from "./scam-analysis";
import type { ContactKey } from "../data/scams/contacts";
import type { RecoveryKey, SourceRef } from "../data/scams/types";
import { sourceRefs, type SourceId } from "../data/scams/sources";

export type ContactChannel =
	| "phone"
	| "text"
	| "whatsapp"
	| "email"
	| "social"
	| "video-call"
	| "qr-code"
	| "website-app"
	| "in-person"
	| "post"
	| "unsure";

export type ClaimedIdentity =
	| "bank"
	| "police-hmrc-council"
	| "family-friend"
	| "company-known"
	| "company-unknown"
	| "romantic"
	| "employer-job"
	| "celebrity"
	| "no-one"
	| "unsure";

export type Pressure =
	| "act-today"
	| "dont-tell-family"
	| "dont-call-bank"
	| "deadline"
	| "special-opportunity"
	| "none";

export type RequestKind =
	| "money-transfer"
	| "gift-cards-crypto"
	| "card-details"
	| "bank-login"
	| "code"
	| "remote-access"
	| "documents"
	| "qr-scan"
	| "investment"
	| "simple-tasks"
	| "intimate-images"
	| "nothing"
	| "unsure";

export type Initiation = "unexpected" | "i-contacted" | "unsure";

export type AlreadyDone =
	| "nothing"
	| "replied"
	| "clicked"
	| "paid-bank"
	| "paid-card"
	| "paid-crypto-gift-cash"
	| "shared-login"
	| "shared-code"
	| "installed"
	| "shared-documents"
	| "courier"
	| "intimate-threat";

export type ContextFlag =
	| "romance-weeks"
	| "investment-mention"
	| "video-call"
	| "easy-tasks"
	| "secret"
	| "courier-enroute"
	| "intimate-threat"
	| "none";

export interface TriageAnswers {
	contact: ContactChannel;
	claimed: ClaimedIdentity;
	pressures: Pressure[];
	request: RequestKind;
	initiation: Initiation;
	already: AlreadyDone;
	context: ContextFlag[];
	messageText?: string;
}

export type TriageTier = "none" | "some" | "strong";

export type BranchId =
	| "code-hijack"
	| "safe-account-courier"
	| "courier-emergency"
	| "deepfake-video"
	| "voice-clone-family"
	| "romance-investment"
	| "investment"
	| "task-scam"
	| "sextortion"
	| "app-fraud"
	| "card-payment"
	| "crypto-gift-cash"
	| "shared-login"
	| "installed-software"
	| "shared-documents"
	| "clicked-link"
	| "high-urgency-impersonation"
	| "legitimate-cautious"
	| "general-caution";

export interface TriageResult {
	branch: BranchId;
	tier: TriageTier;
	tierLabel: string;
	assessment: string;
	matchedPatterns: string[];
	oneStepNow: string;
	immediateSteps: string[];
	verificationScript: string;
	contacts: ContactKey[];
	scotlandContacts: ContactKey[];
	supportContacts: ContactKey[];
	recoveryPath: RecoveryKey | null;
	whatNext: string;
	reassurance: string;
	sources: SourceRef[];
	glossaryTerms: string[];
	sensitiveFindings: Array<"card-number" | "password" | "code">;
	printSummary: string;
	lastReviewed: string;
}

export const TIER_LABELS: Record<TriageTier, string> = {
	none: "No strong warning signs — but stay cautious",
	some: "Several warning signs — verify before doing anything",
	strong: "Strong warning signs — stop contacting the organisation and verify using an independent route you started yourself",
};

export const REASSURANCE =
	"Scams are designed to fool intelligent, careful people. Nothing about feeling fooled means you were careless.";

export const GOLDEN_VERIFICATION_RULE =
	"Never use contact details the contact gave you. End the call or message, then call back on a number you already have: the one on your card, your statement, or saved in your phone.";

const LAST_REVIEWED = "2026-12-16";

const SCOTLAND_KEYS: ContactKey[] = [
	"police-scotland-101",
	"advice-direct-scotland",
	"oscr",
	"cyber-scotland",
];

/** Redact anything that looks like a card number, password or one-time code. */
export function redactSensitive(text: string): string {
	return text
		.replace(/\b(?:\d[ -]*?){13,19}\b/g, "[removed]")
		.replace(/\b(?:one[- ]time code|verification code|security code|code|otp|pin)\s*[:=]?\s*\d{4,8}\b/gi, "[removed]")
		.replace(/\b(password|passcode)\s*[:=]\s*\S+/gi, "$1: [removed]");
}

export function detectSensitive(text: string): Array<"card-number" | "password" | "code"> {
	const findings = new Set<"card-number" | "password" | "code">();
	if (/\b(?:\d[ -]*?){13,19}\b/.test(text)) findings.add("card-number");
	if (/\b(password|passcode|pin)\s*[:=]\s*\S+/i.test(text)) findings.add("password");
	if (/\b(?:one[- ]time code|verification code|otp|security code)\s*[:=]?\s*\d{4,8}\b/i.test(text)) findings.add("code");
	return [...findings];
}

export function resolveBranch(a: TriageAnswers): BranchId {
	const pressures = a.pressures.filter((p) => p !== "none");
	const context = a.context.filter((c) => c !== "none");
	const moneyRequest: RequestKind[] = ["money-transfer", "gift-cards-crypto", "card-details", "bank-login", "investment"];

	if (a.already === "courier" || context.includes("courier-enroute")) return "courier-emergency";
	if (a.request === "code" || a.already === "shared-code") return "code-hijack";
	if (a.request === "intimate-images" || a.already === "intimate-threat" || context.includes("intimate-threat")) return "sextortion";

	if (a.already === "paid-bank") return "app-fraud";
	if (a.already === "paid-card") return "card-payment";
	if (a.already === "paid-crypto-gift-cash") return "crypto-gift-cash";
	if (a.already === "installed") return "installed-software";
	if (a.already === "shared-login") return "shared-login";
	if (a.already === "shared-documents") return "shared-documents";
	if (a.already === "clicked" || a.already === "replied") return "clicked-link";

	if (
		(a.claimed === "bank" || a.claimed === "police-hmrc-council") &&
		(["money-transfer", "gift-cards-crypto", "bank-login"].includes(a.request) || a.request === "remote-access" || pressures.includes("dont-call-bank"))
	) {
		return "safe-account-courier";
	}
	if ((a.contact === "video-call" || context.includes("video-call")) && (moneyRequest.includes(a.request) || a.already !== "nothing")) {
		return "deepfake-video";
	}
	if (
		(context.includes("romance-weeks") || a.claimed === "romantic") &&
		(context.includes("investment-mention") || a.request === "investment" || a.request === "money-transfer" || a.request === "gift-cards-crypto")
	) {
		return "romance-investment";
	}
	if (a.request === "investment" || context.includes("investment-mention") || a.claimed === "celebrity") return "investment";
	if (a.claimed === "employer-job" || a.request === "simple-tasks" || context.includes("easy-tasks")) return "task-scam";
	if (a.claimed === "family-friend" && (moneyRequest.includes(a.request) || a.request === "gift-cards-crypto")) return "voice-clone-family";
	if (
		a.initiation === "unexpected" &&
		pressures.length > 0 &&
		[...moneyRequest, "gift-cards-crypto", "qr-scan", "remote-access", "documents"].includes(a.request)
	) {
		return "high-urgency-impersonation";
	}
	if (
		a.already === "nothing" &&
		a.initiation === "i-contacted" &&
		pressures.length === 0 &&
		(a.request === "nothing" || a.request === "unsure") &&
		!context.some((c) => ["romance-weeks", "investment-mention", "intimate-threat", "courier-enroute"].includes(c))
	) {
		return "legitimate-cautious";
	}
	return "general-caution";
}

export function scoreSignals(a: TriageAnswers): number {
	let score = 0;
	if (a.initiation === "unexpected") score += 2;
	const pressures = a.pressures.filter((p) => p !== "none");
	if (pressures.length > 0) score += Math.min(3, pressures.length + 1);
	if (["code", "remote-access", "money-transfer", "gift-cards-crypto", "card-details", "bank-login", "documents", "investment", "intimate-images", "simple-tasks"].includes(a.request)) score += 2;
	if (["bank", "police-hmrc-council", "celebrity", "romantic", "employer-job", "no-one"].includes(a.claimed)) score += 1;
	if (["phone", "sms", "whatsapp", "social", "video-call", "email"].includes(a.contact)) score += 1;
	const context = a.context.filter((c) => c !== "none");
	if (context.length > 0) score += Math.min(4, context.length * 2);
	if (a.already !== "nothing") score += 3;
	if (a.messageText) {
		const analysis = analyseMessage(a.messageText);
		score += analysis.flags.length;
	}
	return score;
}

export function computeTier(a: TriageAnswers, branch: BranchId): TriageTier {
	const strongBranches: BranchId[] = [
		"code-hijack", "safe-account-courier", "courier-emergency", "deepfake-video", "voice-clone-family",
		"romance-investment", "investment", "task-scam", "sextortion", "app-fraud", "card-payment",
		"crypto-gift-cash", "shared-login", "installed-software", "shared-documents", "high-urgency-impersonation",
	];
	if (strongBranches.includes(branch)) return "strong";
	if (branch === "legitimate-cautious") return "none";
	const score = scoreSignals(a);
	if (score >= 5) return "strong";
	if (score >= 2) return "some";
	return "none";
}

interface BranchCopy {
	patterns: string[];
	assessment: string;
	oneStepNow: string;
	steps: string[];
	script: string;
	contacts: ContactKey[];
	support: ContactKey[];
	recoveryPath: RecoveryKey | null;
	whatNext: string;
	sources: SourceId[];
	glossaryTerms: string[];
}

const BRANCH_COPY: Record<BranchId, BranchCopy> = {
	"code-hijack": {
		patterns: ["WhatsApp account hijack: the 6-digit code trick"],
		assessment: "This pattern is consistent with a well-documented account-hijack scam. A 6-digit code is the key to your account. Genuine companies and real friends never need you to share it.",
		oneStepNow: "Do not share the code. If you already shared it, change your email password first, then log out other devices on that account.",
		steps: [
			"Do not share the code. If it is still on screen, ignore it.",
			"If you shared it, go to the app's settings and log out of any device you do not recognise.",
			"Change your email password first, then the password for the account and anywhere you reused it.",
			"Turn on two-step verification or passkeys and warn your contacts on another channel.",
		],
		script: "I have had a message asking for a verification code. I have not shared it. I am ringing you on your usual number to check whether your account has been hacked.",
		contacts: ["platform-report", "ncsc-phishing", "report-fraud", "bank-card-number"],
		support: ["victim-support", "age-uk", "samaritans"],
		recoveryPath: "shared-login",
		whatNext: "Reporting helps the platform lock the account and warn your contacts. Changing the password and signing out other sessions usually stops the takeover quickly.",
		sources: ["ncsc-phishing", "report-fraud", "take-five"],
		glossaryTerms: ["two-step-verification", "passkey"],
	},
	"safe-account-courier": {
		patterns: ["Bank or police “safe account” and courier fraud"],
		assessment: "This pattern is consistent with a well-documented safe-account and courier fraud. Banks and police never ask you to move money to a safe account, buy crypto, withdraw cash, or hand your card and PIN to a courier. Combined with the request you described, this is a strong warning pattern.",
		oneStepNow: "Hang up now. Call your bank on the number on the back of your card or dial 159 yourself. Do not move any money.",
		steps: [
			"Hang up. Do not transfer money, buy crypto, withdraw cash or hand over your card.",
			"Wait for the dialling tone or use a different phone, then call your bank on the number on your card or dial 159.",
			"If a courier is on the way or someone is waiting for cash, call 999 now.",
			"Report it to Report Fraud on 0300 123 2040, or Police Scotland on 101 in Scotland.",
		],
		script: "I am ringing the number on my card. I have just had a call saying my account is at risk and asking me to move money to a safe account. I have not sent anything. Can you confirm whether that call was genuine?",
		contacts: ["bank-card-number", "stop-scams-159", "emergency-999", "report-fraud", "financial-ombudsman"],
		support: ["victim-support", "age-uk", "silver-line", "samaritans"],
		recoveryPath: "app-fraud",
		whatNext: "Your bank can check recent activity and stop pending payments. Even if you already moved money, calling them within hours gives the best chance of a recall.",
		sources: ["take-five", "stop-scams-uk", "report-fraud", "psr-app-fraud"],
		glossaryTerms: ["caller-id", "spoofing", "app-fraud"],
	},
	"courier-emergency": {
		patterns: ["Bank or police “safe account” and courier fraud"],
		assessment: "This pattern is consistent with courier fraud. No genuine bank or police officer sends a courier to collect your card, PIN or cash. If someone is on the way or waiting, this is an emergency.",
		oneStepNow: "Call 999 now if a courier is on the way, someone is waiting for cash, or you feel threatened.",
		steps: [
			"Call 999 if a courier is on the way, someone is waiting, or you feel unsafe.",
			"Do not open the door to anyone collecting money or cards.",
			"Call your bank on the number on your card or dial 159 once you are safe.",
			"Report it to Report Fraud on 0300 123 2040 or Police Scotland on 101.",
		],
		script: "I am calling 999 because someone may be coming to my home to collect cash or my bank card after a scam call.",
		contacts: ["emergency-999", "bank-card-number", "stop-scams-159", "report-fraud", "police-scotland-101"],
		support: ["victim-support", "age-uk", "silver-line", "samaritans"],
		recoveryPath: "app-fraud",
		whatNext: "Police and your bank can act quickly when a courier is on the way. Your safety comes before any money.",
		sources: ["take-five", "stop-scams-uk", "report-fraud"],
		glossaryTerms: ["app-fraud", "caller-id"],
	},
	"deepfake-video": {
		patterns: ["Deepfake video calls and live impersonation"],
		assessment: "This pattern is consistent with a well-documented live impersonation scam. Seeing someone on video is no longer proof of identity. The reliable check is out-of-band verification, not looking for glitches.",
		oneStepNow: "Stop the payment. Hang up and call the person back on a number you already have, or through your usual work system.",
		steps: [
			"Stop the payment and do not share new bank details.",
			"Hang up and call the person back on a number you already have.",
			"Ask a second person to check, especially for a new payee or large amount.",
			"If money has already been sent, call your bank on the number on your card or dial 159 immediately.",
		],
		script: "I have just had a video call asking me to make an urgent payment. I am calling you back on the number I already have to confirm. Did you ask me to do that?",
		contacts: ["bank-card-number", "stop-scams-159", "report-fraud", "take-five"],
		support: ["victim-support", "age-uk", "samaritans"],
		recoveryPath: "app-fraud",
		whatNext: "Banks and employers can recall or block payments if told quickly. Do not wait to finish the call or reply to the fake account.",
		sources: ["ncsc-agentic", "take-five"],
		glossaryTerms: ["deepfake", "voice-cloning", "out-of-band-verification"],
	},
	"voice-clone-family": {
		patterns: ["Voice cloning and family impersonation calls"],
		assessment: "This pattern is consistent with a well-documented family impersonation scam. A familiar voice on a phone or voice note is not proof of identity, because voices can be cloned from a short recording.",
		oneStepNow: "End the call or do not reply. Ring the person on the number already saved in your phone, not the number they gave you.",
		steps: [
			"End the call or message. Do not send money or gift-card codes.",
			"Call the person on their usual saved number, or call another family member.",
			"Ask for the family safe word if you have one.",
			"If money has been sent, call your bank on the number on your card or dial 159 now.",
		],
		script: "Hi, it is [your name]. I have just had a call saying you were in trouble and needed money. I am ringing your usual number to check. Are you safe and is this really you?",
		contacts: ["bank-card-number", "stop-scams-159", "report-fraud", "age-uk"],
		support: ["victim-support", "age-uk", "silver-line", "samaritans"],
		recoveryPath: "app-fraud",
		whatNext: "A real relative will not mind being checked. If money was sent, calling your bank quickly gives the best chance of stopping it.",
		sources: ["take-five", "report-fraud", "age-uk"],
		glossaryTerms: ["voice-cloning", "safe-word", "out-of-band-verification"],
	},
	"romance-investment": {
		patterns: ["Romance-investment scams"],
		assessment: "This pattern is consistent with a well-documented romance-investment scam. These are sometimes called “pig butchering” scams; the plain term is romance-investment scams. The relationship and the investment are part of the same con.",
		oneStepNow: "Stop sending money and do not pay any fee to unlock a withdrawal. Tell one person you trust today.",
		steps: [
			"Stop sending money and do not pay any tax, fee or release charge.",
			"Call your bank on the number on your card or dial 159 to discuss payments.",
			"Report it to Report Fraud on 0300 123 2040, or Police Scotland on 101.",
			"Contact Victim Support for free, confidential emotional and practical support.",
		],
		script: "I have been speaking to someone online who suggested an investment app. I have not sent any more money. I would like your fraud team to check whether my payments can be stopped.",
		contacts: ["bank-card-number", "stop-scams-159", "report-fraud", "fca-warning-list", "victim-support"],
		support: ["victim-support", "samaritans", "age-uk"],
		recoveryPath: "app-fraud",
		whatNext: "Reports help banks and police trace the accounts. Recovery is possible in some cases but never guaranteed. Be wary of anyone who contacts you offering recovery for a fee.",
		sources: ["fca-scamsmart", "take-five", "report-fraud", "victim-support"],
		glossaryTerms: ["app-fraud", "out-of-band-verification"],
	},
	investment: {
		patterns: ["AI investment and celebrity endorsement scams", "Investment recovery scams"],
		assessment: "This pattern is consistent with a well-documented investment scam. AI makes fake celebrity videos and polished adverts easy to make. A familiar face or smart website is not proof that a firm is authorised.",
		oneStepNow: "Stop before paying or investing. Check the firm and the person on the FCA Firm Checker and Warning List.",
		steps: [
			"Do not send money or sign up through the advert or message.",
			"Check the firm on the FCA register and Warning List, and check FSCS protection.",
			"If you already paid, call your bank on the number on your card or dial 159.",
			"Report it to the FCA Consumer Helpline and Report Fraud.",
		],
		script: "I saw an investment advert and want to check a firm. I have not paid anything yet. Can you confirm whether this firm is authorised by the FCA?",
		contacts: ["fca-firm-checker", "fca-warning-list", "fca-scamsmart", "fscs", "fca-consumer-helpline", "report-fraud", "stop-scams-159"],
		support: ["victim-support", "age-uk", "samaritans"],
		recoveryPath: "app-fraud",
		whatNext: "The FCA can warn others and your bank can check any payment. Crypto is not FSCS protected, so act quickly if money has been sent.",
		sources: ["fca-scamsmart", "fca-warning-list", "fscs-check", "take-five"],
		glossaryTerms: ["deepfake", "out-of-band-verification"],
	},
	"task-scam": {
		patterns: ["Job and task scams, and money-mule recruitment"],
		assessment: "This pattern is consistent with a well-documented task or money-mule scam. Real employers pay you; they do not ask you to pay a fee or move money or parcels for them.",
		oneStepNow: "Stop. Do not pay any fee, deposit or sign-up cost, and do not receive or forward money or parcels.",
		steps: [
			"Leave the group or app and screenshot the messages.",
			"If money has arrived in your bank account, do not move it. Tell your bank immediately.",
			"Report the job offer to Report Fraud and the platform where it was advertised.",
			"Never pass on parcels or money for someone you have not met.",
		],
		script: "I have been offered paid tasks and asked to pay a fee or pass on money. I have not done it. I would like to report it to my bank and the police.",
		contacts: ["report-fraud", "bank-card-number", "platform-report", "citizens-advice"],
		support: ["victim-support", "age-uk", "samaritans"],
		recoveryPath: "app-fraud",
		whatNext: "Using your bank account to move someone else's money can lead to it being frozen. Tell your bank before any money arrives or moves.",
		sources: ["take-five", "report-fraud", "citizens-advice"],
		glossaryTerms: ["money-mule", "app-fraud"],
	},
	sextortion: {
		patterns: ["Sextortion and AI-generated intimate images"],
		assessment: "This pattern is consistent with a well-documented sextortion scam. Do not pay and do not send more images. Payment often leads to more demands, and the threat is not your fault.",
		oneStepNow: "Do not pay or send more images. Keep a screenshot as evidence and tell someone you trust.",
		steps: [
			"Stop the conversation. Do not pay or send more images.",
			"Keep screenshots of the threat and account details as evidence.",
			"Report it to Report Fraud and the platform.",
			"Under 18: use IWF Report Remove. Adults: use StopNCII.org.",
			"Contact Samaritans on 116 123 if you feel distressed or unsafe.",
		],
		script: "I am being threatened with intimate images. I do not want to pay. I need to speak to someone about reporting it and getting images removed.",
		contacts: ["iwf-report-remove", "stop-ncii", "report-fraud", "platform-report", "samaritans"],
		support: ["samaritans", "victim-support", "age-uk"],
		recoveryPath: "sextortion",
		whatNext: "This happens to thousands of people and it will pass. Removing accounts and blocking contact usually ends the campaign.",
		sources: ["iwf-report-remove", "stop-ncii", "samaritans"],
		glossaryTerms: ["deepfake", "sextortion"],
	},
	"app-fraud": {
		patterns: ["Bank transfer / APP fraud", "Bank or police “safe account” and courier fraud"],
		assessment: "This pattern is consistent with a well-documented APP fraud, where someone is tricked into sending money themselves. Since 7 October 2024, UK banks must generally reimburse APP fraud victims within 5 business days, with an £85,000 cap and a £100 excess.",
		oneStepNow: "Call your bank immediately on 159 or the number on your card. Ask them to stop the payment and start an APP fraud claim.",
		steps: [
			"Call your bank on 159 or the number on your card. Say: “I think I've been scammed. I need help stopping a payment.”",
			"Write down the time, amount, recipient account and what you were told.",
			"Report it to Report Fraud on 0300 123 2040. In Scotland, call Police Scotland on 101.",
			"If the bank refuses, complain to them first, then contact the Financial Ombudsman Service free on 0800 023 4567.",
		],
		script: "I think I've been scammed. I need help stopping a payment. I have kept the messages and times. Can you tell me about the APP fraud reimbursement rules?",
		contacts: ["bank-card-number", "stop-scams-159", "report-fraud", "financial-ombudsman", "age-uk"],
		support: ["victim-support", "age-uk", "silver-line", "samaritans"],
		recoveryPath: "app-fraud",
		whatNext: "Recovery is possible but never guaranteed. Reporting helps protect others, and banks may pause a payment for up to 72 hours if they suspect fraud.",
		sources: ["psr-app-fraud", "stop-scams-uk", "report-fraud", "fos-scam"],
		glossaryTerms: ["app-fraud", "chargeback", "section-75"],
	},
	"card-payment": {
		patterns: ["Card payment scam", "Chargeback or Section 75"],
		assessment: "This pattern is consistent with a card payment scam. Contact your bank or card provider straight away. You may be able to use chargeback on a debit card, or Section 75 on a credit card purchase of £100 to £30,000.",
		oneStepNow: "Call your bank or card provider on the number on your card. Ask them to cancel the card and start a chargeback or Section 75 claim.",
		steps: [
			"Call your bank or card provider on the number on your card.",
			"Cancel the card and ask for a replacement if details were shared.",
			"Report it to Report Fraud and keep receipts and messages.",
			"Ask about chargeback (debit) or Section 75 (credit purchases £100–£30,000).",
		],
		script: "I paid by card for something that was not genuine. I would like to cancel the card and start a chargeback or Section 75 claim.",
		contacts: ["bank-card-number", "report-fraud", "financial-ombudsman", "citizens-advice"],
		support: ["victim-support", "age-uk", "samaritans"],
		recoveryPath: "card-payment",
		whatNext: "Card rules have time limits, so tell your bank as soon as you can. Keep a copy of what you sent them.",
		sources: ["take-five", "report-fraud", "fos-scam"],
		glossaryTerms: ["chargeback", "section-75"],
	},
	"crypto-gift-cash": {
		patterns: ["Crypto, gift card or cash payment", "Investment or romance-investment scam"],
		assessment: "This pattern is consistent with a well-documented scam using crypto, gift cards or cash. Recovery is unlikely for these payment methods. Report it anyway; it helps investigations and protects others.",
		oneStepNow: "Stop any further payment and report it to Report Fraud on 0300 123 2040 or Police Scotland on 101. Do not pay a recovery agent.",
		steps: [
			"Stop all contact and do not pay any more fees or taxes.",
			"Report it to Report Fraud on 0300 123 2040, or Police Scotland on 101 in Scotland.",
			"Gift-card codes: tell the card issuer straight away.",
			"Crypto: tell your exchange or wallet provider and report the wallet address.",
		],
		script: "I think I have been scammed into paying with crypto or gift cards. I have not sent any more. I would like to report it and ask what can be traced.",
		contacts: ["report-fraud", "bank-card-number", "fca-warning-list"],
		support: ["victim-support", "age-uk", "samaritans"],
		recoveryPath: "crypto-gift-cash",
		whatNext: "Recovery is unlikely, but reporting helps police and may help protect someone else. Beware of anyone who contacts you offering recovery for a fee.",
		sources: ["fca-crypto-warning", "report-fraud", "take-five"],
		glossaryTerms: ["app-fraud"],
	},
	"shared-login": {
		patterns: ["Account hijack or password exposure", "SIM-swap and MFA-fatigue attacks"],
		assessment: "This pattern is consistent with a well-documented account takeover attempt. The login details or code you shared could give someone access to your account.",
		oneStepNow: "From a device you trust, change your email password first, then change the other password and enable two-step verification or passkeys.",
		steps: [
			"Change your email password first, because email can reset other accounts.",
			"Change any password you reused, and sign out of other sessions.",
			"Turn on two-step verification or passkeys, and check email forwarding rules.",
			"Tell your bank if you shared a banking password or code.",
		],
		script: "I shared a password or code and need to secure my account. I have changed my email password first. Can you check for suspicious activity?",
		contacts: ["bank-card-number", "ncsc-scams-advice", "report-fraud", "platform-report"],
		support: ["victim-support", "age-uk", "samaritans"],
		recoveryPath: "shared-login",
		whatNext: "Changing your email password first is the most important step. Then check bank statements and other accounts for changes.",
		sources: ["ncsc-passkeys", "ncsc-scams-advice", "report-fraud"],
		glossaryTerms: ["two-step-verification", "passkey"],
	},
	"installed-software": {
		patterns: ["Tech support and remote-access scams"],
		assessment: "This pattern is consistent with a well-documented remote-access scam. If someone had control of your device, treat any banking passwords you entered as compromised.",
		oneStepNow: "Disconnect the affected device from the internet now. Do not use it for banking or email until it has been cleaned.",
		steps: [
			"Disconnect the device from Wi-Fi or cable.",
			"From a different trusted device, change your email password first, then banking and other passwords.",
			"Tell your bank someone may have had access to your device.",
			"Follow NCSC guidance to clean it, or ask a repairer you trust.",
		],
		script: "Someone may have had remote access to my device. I have disconnected it. I would like to check my bank account and secure my passwords.",
		contacts: ["bank-card-number", "ncsc-scams-advice", "report-fraud", "citizens-advice"],
		support: ["victim-support", "age-uk", "samaritans"],
		recoveryPath: "installed-software",
		whatNext: "Using a different device to change passwords stops the person watching you type new ones. Report it so your bank can watch for unusual activity.",
		sources: ["ncsc-scams-advice", "take-five", "report-fraud"],
		glossaryTerms: ["out-of-band-verification"],
	},
	"shared-documents": {
		patterns: ["Identity theft and data harvesting"],
		assessment: "This pattern is consistent with a well-documented identity data harvesting scam. Criminals can use document details to apply for credit or open accounts in your name.",
		oneStepNow: "Apply for Cifas Protective Registration and check your free statutory credit reports with Experian, Equifax and TransUnion.",
		steps: [
			"Write down what you shared and when.",
			"Apply for Cifas Protective Registration (£25 for 2 years).",
			"Check your credit reports for accounts or searches you do not recognise.",
			"Report it to Report Fraud and the ICO if your data was misused.",
		],
		script: "I shared personal documents before checking. I would like to protect my identity and report it.",
		contacts: ["cifas", "credit-reports", "report-fraud", "ico"],
		support: ["victim-support", "age-uk", "samaritans"],
		recoveryPath: "shared-documents",
		whatNext: "Protective Registration and credit checks help you spot misuse early. Watch for follow-up messages that use the details you shared.",
		sources: ["cifas", "ico-spam", "report-fraud"],
		glossaryTerms: ["out-of-band-verification"],
	},
	"clicked-link": {
		patterns: ["Phishing link or message"],
		assessment: "This pattern is consistent with a phishing message. Clicking a link alone does not usually cause harm if you did not enter details or install anything. Stay cautious for follow-up messages.",
		oneStepNow: "Close the page and do not enter anything. If you did enter details, call your bank now on the number on your card or dial 159.",
		steps: [
			"Close the page or app.",
			"Do not download anything or call any number shown on it.",
			"If you entered details, call your bank on the number on your card or 159.",
			"Report the message: forward texts to 7726 and emails to report@phishing.gov.uk.",
		],
		script: "I clicked a suspicious link and want to check whether my account is safe. I did not enter any details.",
		contacts: ["ncsc-scam-websites", "report-fraud", "phishing-report-email", "bank-card-number"],
		support: ["victim-support", "age-uk", "samaritans"],
		recoveryPath: "clicked-link",
		whatNext: "Reporting helps remove scam sites. Watch for a follow-up message referencing the link, because that may be a second attempt.",
		sources: ["ncsc-phishing", "govuk-report-phishing", "report-fraud"],
		glossaryTerms: ["smishing", "quishing", "vishing"],
	},
	"high-urgency-impersonation": {
		patterns: ["Polished AI phishing emails, texts and messaging scams", "Impersonation scam"],
		assessment: "This pattern is consistent with a well-documented impersonation and phishing scam. Unexpected contact, urgency and a request for money or details are strong warning signs. Zero typos is now normal, so check the sender and verify through a channel you start yourself.",
		oneStepNow: "Do not pay, reply or tap any link. End the contact and verify using a number or app you already have.",
		steps: [
			"Do not pay, reply, scan a QR code or tap a link.",
			"Open the organisation's own app or type its address yourself.",
			"Call the number on your card, bill or official website, not the one in the message.",
			"Report it: texts to 7726, emails to report@phishing.gov.uk, or Report Fraud.",
		],
		script: "I received an unexpected message asking for money or details. I have not paid or replied. Can you confirm whether your organisation contacted me?",
		contacts: ["bank-card-number", "stop-scams-159", "report-fraud", "ncsc-phishing", "phishing-report-email", "scam-texts-7726"],
		support: ["victim-support", "age-uk", "samaritans"],
		recoveryPath: "clicked-link",
		whatNext: "Stopping before paying is a real win. Most people do not stop in time. Reporting helps protect others.",
		sources: ["ncsc-phishing", "take-five", "report-fraud"],
		glossaryTerms: ["smishing", "vishing", "spoofing", "out-of-band-verification"],
	},
	"legitimate-cautious": {
		patterns: ["Legitimate-looking contact — stay cautious"],
		assessment: "No strong warning signs came up from your answers. That is not a guarantee. Some genuine organisations do ask for payments, codes or documents — but combined with urgency or secrecy, that would become a strong warning pattern.",
		oneStepNow: "Still verify through a channel you started yourself before sharing anything or paying.",
		steps: [
			"Use the organisation's official app, website or the number on your card or bill.",
			"Do not use contact details from the message to verify it.",
			"If anything changes or feels pressured, stop and check again.",
		],
		script: "I received a message about my account and want to check it is genuine. I am calling the number I found myself. Can you confirm whether you contacted me?",
		contacts: ["bank-card-number", "ncsc-phishing", "report-fraud"],
		support: ["age-uk", "silver-line", "samaritans"],
		recoveryPath: null,
		whatNext: "You do not need to do anything urgent. Keep the message and check later if you are unsure.",
		sources: ["take-five", "ncsc-phishing"],
		glossaryTerms: ["out-of-band-verification"],
	},
	"general-caution": {
		patterns: ["General scam warning signs"],
		assessment: "Your answers do not match one single scam pattern, but some warning signs are present. This pattern is consistent with a well-documented scam type. Pause and verify before doing anything.",
		oneStepNow: "Pause here for a moment. Do not pay, reply or share a code. Check through a channel you started yourself.",
		steps: [
			"Do not pay, reply, tap links or share one-time codes.",
			"Check the organisation using its official app, website or a number you already have.",
			"If money has been paid or details shared, call your bank on the number on your card or dial 159.",
			"Report suspicious messages: texts to 7726, emails to report@phishing.gov.uk, or Report Fraud.",
		],
		script: "I received a message I am unsure about. I have not paid or shared anything. Can you confirm whether this contact came from you?",
		contacts: ["bank-card-number", "stop-scams-159", "report-fraud", "ncsc-phishing"],
		support: ["victim-support", "age-uk", "samaritans"],
		recoveryPath: "clicked-link",
		whatNext: "Stopping before paying is the win. Take your time and check through a route you trust.",
		sources: ["ncsc-phishing", "take-five", "report-fraud"],
		glossaryTerms: ["out-of-band-verification", "smishing", "vishing"],
	},
};

export const BRAVE_REASSURANCE = REASSURANCE;

export function evaluateTriage(a: TriageAnswers): TriageResult {
	const branch = resolveBranch(a);
	const tier = computeTier(a, branch);
	const copy = BRANCH_COPY[branch];
	const sensitiveFindings = a.messageText ? detectSensitive(a.messageText) : [];

	const extraContacts: ContactKey[] = [];
	if (a.already === "paid-bank" && !copy.contacts.includes("bank-card-number")) extraContacts.push("bank-card-number");

	const allContacts = Array.from(new Set<ContactKey>([...copy.contacts, ...extraContacts]));
	const scotlandContacts = allContacts.filter((key) => SCOTLAND_KEYS.includes(key));
	const supportContacts = Array.from(new Set<ContactKey>([...copy.support]));

	const hasSecrecy = a.pressures.includes("dont-tell-family") || a.pressures.includes("dont-call-bank");

	const assessment = hasSecrecy && branch !== "sextortion"
		? `${copy.assessment} Being asked to keep it secret from family or your bank is a particularly strong warning sign.`
		: copy.assessment;

	const printSummary = [
		"What you told us",
		`Contact: ${a.contact}; who they claimed to be: ${a.claimed}; what they asked for: ${a.request}.`,
		"Calm assessment",
		`${TIER_LABELS[tier]}. ${assessment}`,
		"One step now",
		copy.oneStepNow,
		"Verify independently",
		copy.script,
		"Report and support",
		"Report Fraud 0300 123 2040 (Police Scotland 101 in Scotland). Bank on 159 or the number on your card. Victim Support 0808 168 9111.",
		"Source review date",
		LAST_REVIEWED,
	].join("\n");

	return {
		branch,
		tier,
		tierLabel: TIER_LABELS[tier],
		assessment,
		matchedPatterns: copy.patterns,
		oneStepNow: copy.oneStepNow,
		immediateSteps: copy.steps,
		verificationScript: copy.script,
		contacts: allContacts,
		scotlandContacts,
		supportContacts,
		recoveryPath: copy.recoveryPath,
		whatNext: copy.whatNext,
		reassurance: REASSURANCE,
		sources: sourceRefs(copy.sources, LAST_REVIEWED),
		glossaryTerms: copy.glossaryTerms,
		sensitiveFindings,
		printSummary,
		lastReviewed: LAST_REVIEWED,
	};
}

export const TRIAGE_STEPS = [
	"contact",
	"claimed",
	"pressures",
	"request",
	"initiation",
	"already",
	"context",
] as const;
