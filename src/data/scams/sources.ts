import type { SourceRef } from "./types";

export interface SourceEntry {
	label: string;
	url: string;
	organization: string;
	tier: 1 | 2 | 3 | 4;
}

/** Shared source registry. Records mint SourceRef objects through sourceRefs(). */
export const sources = {
	"ncsc-phishing": {
		label: "Phishing scams: how to spot and report them",
		url: "https://www.ncsc.gov.uk/collection/phishing-scams",
		organization: "National Cyber Security Centre",
		tier: 1,
	},
	"ncsc-agentic": {
		label: "Familiar weaknesses, exploited faster: defending against agentic cyber attacks",
		url: "https://www.ncsc.gov.uk/blogs/familiar-weaknesses-exploited-faster-defending-against-agentic-cyber-attacks",
		organization: "National Cyber Security Centre",
		tier: 1,
	},
	"ncsc-step-change": {
		label: "A major step change in AI's offensive cyber capability demands a response",
		url: "https://www.ncsc.gov.uk/blogs/major-step-change-in-ais-offensive-cyber-capability-demands-response",
		organization: "National Cyber Security Centre",
		tier: 1,
	},
	"ncsc-scams-advice": {
		label: "NCSC advice for everyone: passwords, devices, phishing and account security",
		url: "https://www.ncsc.gov.uk/section/advice-guidance/you-your-family",
		organization: "National Cyber Security Centre",
		tier: 1,
	},
	"ncsc-passkeys": {
		label: "Passkeys and multi-factor authentication guidance",
		url: "https://www.ncsc.gov.uk/collection/device-security-guidance",
		organization: "National Cyber Security Centre",
		tier: 1,
	},
	"report-fraud": {
		label: "Report Fraud — report suspicious messages, calls and websites",
		url: "https://www.reportfraud.police.uk/how-to-report-suspicious-activity",
		organization: "Report Fraud (City of London Police)",
		tier: 1,
	},
	"govuk-report-phishing": {
		label: "Avoid and report internet scams and phishing",
		url: "https://www.gov.uk/report-suspicious-emails-websites-phishing",
		organization: "GOV.UK",
		tier: 1,
	},
	"govuk-hmrc-scams": {
		label: "Identify HMRC-related scam emails, texts and phone calls",
		url: "https://www.gov.uk/guidance/identify-hmrc-related-scam-phone-calls-emails-and-text-messages",
		organization: "HMRC / GOV.UK",
		tier: 1,
	},
	"govuk-pension-cold-calling": {
		label: "Ban on pensions cold calling and pension scam guidance",
		url: "https://www.gov.uk/government/news/pensions-cold-calling-banned",
		organization: "GOV.UK / Department for Work and Pensions",
		tier: 1,
	},
	"fca-scamsmart": {
		label: "ScamSmart: investment scam checks and warning list",
		url: "https://www.fca.org.uk/scamsmart",
		organization: "Financial Conduct Authority",
		tier: 1,
	},
	"fca-warning-list": {
		label: "Warning list of unauthorised firms and clone firms",
		url: "https://www.fca.org.uk/consumers/warning-list-unauthorised-firms",
		organization: "Financial Conduct Authority",
		tier: 1,
	},
	"fca-firm-checker": {
		label: "Financial Services Register — check a firm or person",
		url: "https://register.fca.org.uk/",
		organization: "Financial Conduct Authority",
		tier: 1,
	},
	"fca-crypto-warning": {
		label: "Cryptoassets: what you need to know and scam warnings",
		url: "https://www.fca.org.uk/consumers/cryptoassets",
		organization: "Financial Conduct Authority",
		tier: 1,
	},
	"fscs-check": {
		label: "Check your savings are protected by FSCS",
		url: "https://www.fscs.org.uk/check/",
		organization: "Financial Services Compensation Scheme",
		tier: 1,
	},
	"psr-app-fraud": {
		label: "Authorised push payment (APP) fraud reimbursement rules",
		url: "https://psr.org.uk/information-for-consumers/app-fraud-reimbursement-protections",
		organization: "Payment Systems Regulator",
		tier: 1,
	},
	"fos-scam": {
		label: "Financial Ombudsman Service — fraud and scam complaints",
		url: "https://www.financial-ombudsman.org.uk/",
		organization: "Financial Ombudsman Service",
		tier: 1,
	},
	"take-five": {
		label: "Take Five — Stop, Challenge, Protect",
		url: "https://www.takefive-stopfraud.org.uk/",
		organization: "UK Finance / Take Five",
		tier: 2,
	},
	"uk-finance-fraud": {
		label: "Annual Fraud Report and fraud prevention guidance",
		url: "https://www.ukfinance.org.uk/",
		organization: "UK Finance",
		tier: 2,
	},
	"stop-scams-uk": {
		label: "Stop Scams UK and the 159 phone service",
		url: "https://stopscamsuk.org.uk/",
		organization: "Stop Scams UK",
		tier: 2,
	},
	"cifas": {
		label: "Cifas Protective Registration and identity fraud advice",
		url: "https://www.cifas.org.uk/",
		organization: "Cifas",
		tier: 2,
	},
	"ico-spam": {
		label: "ICO — nuisance calls, texts and data protection",
		url: "https://ico.org.uk/for-the-public/",
		organization: "Information Commissioner's Office",
		tier: 1,
	},
	"companies-house": {
		label: "Companies House register",
		url: "https://find-and-update.company-information.service.gov.uk/",
		organization: "Companies House",
		tier: 1,
	},
	"charity-commission": {
		label: "Charity Commission register",
		url: "https://register-of-charities.charitycommission.gov.uk/",
		organization: "Charity Commission for England and Wales",
		tier: 1,
	},
	"oscr": {
		label: "Scottish Charity Register",
		url: "https://www.oscr.org.uk/",
		organization: "Office of the Scottish Charity Regulator",
		tier: 1,
	},
	"abta": {
		label: "Find an ABTA member",
		url: "https://www.abta.com/find-a-member",
		organization: "ABTA",
		tier: 2,
	},
	"atol": {
		label: "Check ATOL protection",
		url: "https://www.atol.org.uk/",
		organization: "ATOL",
		tier: 1,
	},
	"star": {
		label: "STAR member check",
		url: "https://www.star.org.uk/",
		organization: "Society of Ticket Agents and Retailers",
		tier: 2,
	},
	"hmrc-scam-reporting": {
		label: "HMRC scam reporting: texts to 60599, emails to phishing@hmrc.gov.uk",
		url: "https://www.gov.uk/guidance/identify-hmrc-related-scam-phone-calls-emails-and-text-messages",
		organization: "HMRC",
		tier: 1,
	},
	"iwf-report-remove": {
		label: "Report Remove — remove intimate images online (under 18)",
		url: "https://iwf.org.uk/our-technology/report-remove",
		organization: "Internet Watch Foundation",
		tier: 2,
	},
	"stop-ncii": {
		label: "StopNCII.org — stop intimate images being shared",
		url: "https://stopncii.org/",
		organization: "SWGfL",
		tier: 2,
	},
	"samaritans": {
		label: "Samaritans — emotional support",
		url: "https://www.samaritans.org/",
		organization: "Samaritans",
		tier: 3,
	},
	"victim-support": {
		label: "Victim Support — fraud and cyber crime",
		url: "https://www.victimsupport.org.uk/",
		organization: "Victim Support",
		tier: 3,
	},
	"age-uk": {
		label: "Age UK — advice and support",
		url: "https://www.ageuk.org.uk/",
		organization: "Age UK",
		tier: 3,
	},
	"silver-line": {
		label: "The Silver Line — 24/7 support for older adults",
		url: "https://www.thesilverline.org.uk/",
		organization: "The Silver Line",
		tier: 3,
	},
	"citizens-advice": {
		label: "Citizens Advice — consumer advice",
		url: "https://www.citizensadvice.org.uk/",
		organization: "Citizens Advice",
		tier: 3,
	},
	"advice-direct-scotland": {
		label: "consumeradvice.scot",
		url: "https://www.consumeradvice.scot/",
		organization: "Advice Direct Scotland",
		tier: 3,
	},
	"cyber-scotland": {
		label: "CyberScotland — cyber resilience hub",
		url: "https://www.cyberscotland.com/",
		organization: "CyberScotland",
		tier: 1,
	},
	"moneyhelper-pensionwise": {
		label: "Pension Wise — free pension guidance",
		url: "https://www.moneyhelper.org.uk/en/pensions-and-retirement/pension-wise",
		organization: "MoneyHelper / Pension Wise",
		tier: 3,
	},
	"homesitters-no": {
		label: "Safe words for family scam checks",
		url: "https://www.ageuk.org.uk/information-advice/money-legal/scams-fraud/",
		organization: "Age UK",
		tier: 3,
	},
	"ncsc-phishing-report": {
		label: "Report a scam website to the NCSC",
		url: "https://www.ncsc.gov.uk/collection/phishing-scams/report-scam-website",
		organization: "National Cyber Security Centre",
		tier: 1,
	},
	"talk-about-scams": {
		label: "Friends Against Scams — free awareness training",
		url: "https://www.friendsagainstscams.org.uk/",
		organization: "Friends Against Scams",
		tier: 2,
	},
} as const satisfies Record<string, SourceEntry>;

export type SourceId = keyof typeof sources;

export function sourceRefs(ids: SourceId[], lastReviewed = "2026-12-16"): SourceRef[] {
	return ids.map((id) => ({ ...sources[id], lastReviewed }));
}

export const ALL_SOURCES: SourceEntry[] = Object.values(sources);
