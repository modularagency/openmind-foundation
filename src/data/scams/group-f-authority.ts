import type { ScamRecord } from "./types";
import { sourceRefs } from "./sources";

const REVIEWED = "2026-12-16";

export const GROUP_F_SCAMS: ScamRecord[] = [
	{
		id: "government-tax-rebate-scams",
		slug: "government-tax-rebate-scams",
		title: "HMRC, DVLA, council tax, TV Licensing and energy-rebate scams",
		category: "authority-imposters",
		aliases: ["HMRC refund text", "council tax refund scam", "TV licence scam", "energy rebate scam", "DVLA text"],
		riskLevel: "moderate-to-high",
		channels: ["email", "sms", "phone", "post"],
		plainEnglishSummary: "A message claims to be from HMRC, DVLA, your council, TV Licensing or an energy supplier. It offers a refund, rebate or discount, or threatens a fine, and asks for a payment or your bank details.",
		howAiChangesIt: "AI helps make messages and fake government pages look accurate and personal. Spelling mistakes are no longer a reliable clue.",
		aiTechniques: ["AI-written text", "AI-generated websites", "voice clone"],
		commonTactics: [
			"You are owed a tax refund or energy rebate and must claim it online.",
			"A small fee or card payment is needed to release the refund.",
			"You face a fine or court action if you do not pay quickly.",
			"The message comes from a number or email that imitates a government body.",
		],
		redFlagPhrases: [
			'(Illustrative) "HMRC: You are due a tax refund of £412.60. Claim it here within 24 hours before it expires: hmrc-refund-link.top"',
			'(Illustrative) "Your council tax discount has not been applied. Pay £35 admin fee to keep it."',
		],
		calmSignals: [
			"HMRC or a council asks for a payment or bank details by text or email.",
			"A refund is offered through a link or a deadline.",
			"The message threatens a fine or court action if you do not act.",
			"You were not expecting contact about tax, benefits or energy.",
		],
		greenFlags: [
			"HMRC never texts a refund link. Government services use GOV.UK or your online account.",
			"You can sign in to your own account or call the official number you look up.",
		],
		urgencyModel: "Authority and a deadline. A refund feels like good news; a fine feels like a threat.",
		paymentMethods: ["card", "bank transfer"],
		whatToDoStepByStep: [
			"Do not click the link or pay any fee. Do not call the number in the message.",
			"Check your account by signing in at GOV.UK, or call HMRC on 0300 200 3300 from your own search.",
			"Forward scam HMRC texts to 60599 and emails to phishing@hmrc.gov.uk.",
			"Report the message to Report Fraud or the NCSC phishing service.",
		],
		verificationScript: "I have had a message claiming to be from HMRC about a refund. I have not clicked or paid. Can you confirm whether HMRC contacted me?",
		ukSupportAndReporting: ["hmrc-scams", "hmrc-tax-queries", "govuk-report-phishing", "report-fraud", "bank-card-number", "citizens-advice"],
		recoveryPath: "card-details",
		affectsGroups: ["everyone", "older adults", "taxpayers", "benefits claimants"],
		seasonality: "HMRC scams peak around January and July, the self-assessment and tax credit dates.",
		sources: sourceRefs(["govuk-hmrc-scams", "hmrc-scam-reporting", "ncsc-phishing", "govuk-report-phishing", "report-fraud"], REVIEWED),
		lastReviewed: REVIEWED,
	},
	{
		id: "fake-ai-apps-extensions",
		slug: "fake-ai-apps-extensions",
		title: "Fake AI apps, browser extensions and malicious downloads",
		category: "authority-imposters",
		aliases: ["fake ChatGPT app", "AI detector scam", "malicious browser extension", "lookalike AI tool"],
		riskLevel: "moderate-to-high",
		channels: ["website-app", "social", "email"],
		plainEnglishSummary: "A free AI tool, browser extension or app looks like a well-known service but is a fake. It can steal your logins, read your data, or charge you for something it cannot do.",
		howAiChangesIt: "AI makes it easy to create polished lookalike apps, ads and fake reviews. A professional design is not proof that a tool is genuine.",
		aiTechniques: ["AI-generated websites", "AI-written text", "AI-generated reviews"],
		commonTactics: [
			"A lookalike AI tool appears in search ads or social media.",
			"A free extension asks for permission to read all sites you visit.",
			"A fake AI detector or writing tool asks you to sign in with email.",
			"The app charges a subscription after a 'free' trial you did not notice.",
		],
		redFlagPhrases: [
			'(Illustrative) "Free unlimited AI writer — no login needed. Download this browser extension to unlock premium features."',
			'(Illustrative) "AI detector says your essay is 98% AI. Pay £19.99 to reveal the full report."',
		],
		calmSignals: [
			"The app or extension is not from the official publisher.",
			"It asks for your email password or access to all sites.",
			"It promises to detect AI with certainty, which is not possible.",
		],
		greenFlags: [
			"Check the publisher name, download counts and recent reviews in the official app store.",
			"Official tools let you sign in at the company's own address you type yourself.",
		],
		urgencyModel: "Curiosity and convenience. Free tools feel low-risk, and a fake deadline or discount makes you sign up quickly.",
		paymentMethods: ["card"],
		whatToDoStepByStep: [
			"Do not download it and do not sign in with your main email.",
			"If you installed an extension, remove it from your browser settings.",
			"Change your email password first, then any other password you reused.",
			"Check your browser extensions and signed-in devices, and report the app to the store.",
		],
		verificationScript: "I am checking an AI app or browser extension. I have not installed it. Can you confirm whether this publisher and tool are genuine?",
		ukSupportAndReporting: ["ncsc-scams-advice", "report-fraud", "bank-card-number", "ico", "cyber-scotland"],
		recoveryPath: "shared-login",
		affectsGroups: ["AI users", "students", "parents", "older adults"],
		sources: sourceRefs(["ncsc-phishing", "ncsc-scams-advice", "report-fraud", "cyber-scotland"], REVIEWED),
		lastReviewed: REVIEWED,
	},
];
