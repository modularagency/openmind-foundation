import type { CategoryId } from "./types";

export interface RelatedLink {
	label: string;
	href: string;
}

const BY_CATEGORY: Record<CategoryId, RelatedLink[]> = {
	investment: [
		{ label: "What uncensored AI models mean for everyday safety", href: "/news/qwen4-35b-uncensored-ai-everyday-safety" },
		{ label: "AI policy, translated into everyday life", href: "/news/policy-plain-english" },
		{ label: "Spotting AI scams and deepfakes (free course)", href: "/courses/spotting-ai-scams-deepfakes" },
	],
	"impersonation-person": [
		{ label: "Six scam messages doing the rounds this month", href: "/news/six-scam-messages-this-month" },
		{ label: "Protect yourself: safe words and verification", href: "/scam-checker/protect-yourself" },
		{ label: "What uncensored AI models mean for everyday safety", href: "/news/qwen4-35b-uncensored-ai-everyday-safety" },
	],
	"account-identity": [
		{ label: "Five phone settings worth changing this week", href: "/news/phone-settings-worth-changing" },
		{ label: "Protect yourself: passkeys and 2SV", href: "/scam-checker/protect-yourself" },
		{ label: "Cheat sheets", href: "/cheat-sheets" },
	],
	"messages-links": [
		{ label: "Six scam messages doing the rounds this month", href: "/news/six-scam-messages-this-month" },
		{ label: "What uncensored AI models mean for everyday safety", href: "/news/qwen4-35b-uncensored-ai-everyday-safety" },
		{ label: "Why AI makes things up (and how to spot it)", href: "/news/why-ai-makes-things-up" },
	],
	"everyday-transactions": [
		{ label: "Six scam messages doing the rounds this month", href: "/news/six-scam-messages-this-month" },
		{ label: "Report and recover hub", href: "/scam-checker/report-and-recover" },
		{ label: "Cheat sheets", href: "/cheat-sheets" },
	],
	"authority-imposters": [
		{ label: "AI policy, translated into everyday life", href: "/news/policy-plain-english" },
		{ label: "What uncensored AI models mean for everyday safety", href: "/news/qwen4-35b-uncensored-ai-everyday-safety" },
		{ label: "Five phone settings worth changing this week", href: "/news/phone-settings-worth-changing" },
	],
};

export function relatedLinksFor(category: CategoryId): RelatedLink[] {
	return BY_CATEGORY[category] ?? [];
}
