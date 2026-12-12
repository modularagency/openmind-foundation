export interface ScamFlag {
	id: string;
	title: string;
	detail: string;
}

export type ScamRisk = "none" | "some" | "many";

export interface ScamAnalysis {
	flags: ScamFlag[];
	risk: ScamRisk;
	summary: string;
	verify: string[];
	next: string[];
}

interface Rule extends ScamFlag {
	pattern: RegExp;
}

const RULES: Rule[] = [
	{
		id: "urgency",
		title: "Urgency and a deadline",
		detail:
			"Scams try to move you before you can check. A real organisation rarely needs an answer in minutes.",
		pattern:
			/\b(urgent|immediately|right now|within \d+ (hours|minutes)|final warning|last chance|act now|expires?|suspended|blocked|today only)\b/i,
	},
	{
		id: "payment",
		title: "A payment, refund or bank detail",
		detail:
			"Money is the point of most scams. Be wary of new account numbers, small fees and refunds you did not ask for.",
		pattern:
			/\b(bank details|account number|sort code|transfer|payment|pay £|payment link|refund|invoice|fee|direct debit|deposit)\b/i,
	},
	{
		id: "impersonation",
		title: "A familiar name and logo",
		detail:
			"Anyone can copy a name. Check the sender address and the domain, not the display name.",
		pattern:
			/\b(hmrc|royal mail|parcel force|parcelforce|dpd|evri|amazon|microsoft|apple support|your bank|paypal|tv licensing|police|council|nhs|courier)\b/i,
	},
	{
		id: "codes",
		title: "A code, password or login request",
		detail:
			"No genuine support agent needs your password, PIN or one-time code. A code read aloud is often the whole scam.",
		pattern:
			/\b(password|pin\b|one-time code|verification code|security code|2fa|login|sign in|card details|card number|cvv)\b/i,
	},
	{
		id: "link",
		title: "A link to check carefully",
		detail:
			"Shortened links and extra words in a domain hide the real destination. Type the address yourself instead.",
		pattern:
			/(https?:\/\/|www\.|\b(bit\.ly|t\.co|tinyurl)\b|\.(top|xyz|click|info)\b)/i,
	},
	{
		id: "threat",
		title: "A threat or a penalty",
		detail:
			"Threats of a fine, a closed account or legal action are designed to panic you into replying.",
		pattern:
			/\b(account (closed|suspended)|fine\b|legal action|arrest|court|parcel (returned|held)|final notice|debt collector)\b/i,
	},
	{
		id: "voice",
		title: "A voice, call or recording",
		detail:
			"Cloned voices are short, cheap and convincing, especially on a bad line. Hang up and call back on a number you already have.",
		pattern:
			/\b(voice|cloned|recording|call from|phone call|spoke to|audio message|voicemail)\b/i,
	},
	{
		id: "job",
		title: "A job offer with a cost",
		detail:
			"Real employers do not ask you to pay for equipment or share bank details before a contract.",
		pattern:
			/\b(job offer|interview|work from home|salary|equipment fee|cheque|recruiter|hiring)\b/i,
	},
	{
		id: "crypto",
		title: "Crypto or gift cards",
		detail:
			"Gift cards and crypto are hard to trace and hard to reverse, which is why scammers ask for them.",
		pattern:
			/\b(bitcoin|crypto|gift card|voucher|itunes card|steam card)\b/i,
	},
];

const VERIFY = [
	"Open the organisation's own app, or type its address into a new browser tab.",
	"Call the number printed on your card, bill or the back of your bank card.",
	"Ask someone you trust to read the message before you reply or pay.",
];

const NEXT = [
	"Do not reply, call the number in the message, or tap the link.",
	"If you have already paid or shared a code, call your bank now.",
	"Report it to Action Fraud, and forward suspicious texts to 7726.",
];

/**
 * Heuristic, calm read of a message. It reports signs, never proof, and always
 * pairs the flags with independent verification and next steps.
 */
export function analyseMessage(text: string): ScamAnalysis {
	const flags = RULES.filter((rule) => rule.pattern.test(text)).map(
		({ id, title, detail }) => ({ id, title, detail }),
	);
	const risk: ScamRisk = flags.length === 0 ? "none" : flags.length < 3 ? "some" : "many";

	const summary =
		risk === "many"
			? "Several common scam signs are here. Treat the message as unsafe until you have checked it independently."
			: risk === "some"
				? "Some common scam signs are here. Slow down and verify before you reply, pay or click."
				: "Nothing obvious stands out. That is not a guarantee, so still verify through a channel you trust.";

	return { flags, risk, summary, verify: VERIFY, next: NEXT };
}
