import type { CategoryMeta } from "./types";

export const SCAM_CATEGORIES: CategoryMeta[] = [
	{
		id: "investment",
		group: "Group A — Investment & romance-investment",
		label: "Investment and romance-investment",
		description: "Fake investments, celebrity endorsements, long-con romance, recovery offers and pension or loan fees.",
	},
	{
		id: "impersonation-person",
		group: "Group B — Impersonation (person)",
		label: "Impersonation of people and officials",
		description: "Cloned voices, fake family emergencies, safe-account calls, deepfake video calls and fake law enforcement.",
	},
	{
		id: "account-identity",
		group: "Group C — Account & identity compromise",
		label: "Account and identity compromise",
		description: "Account takeovers, SIM swaps, remote-access scams and personal data theft.",
	},
	{
		id: "messages-links",
		group: "Group D — Messages & links",
		label: "Messages, links and AI phishing",
		description: "Polished phishing, QR codes, task and money-mule offers, and intimate-image sextortion.",
	},
	{
		id: "everyday-transactions",
		group: "Group E — Everyday transactions",
		label: "Everyday purchases and bookings",
		description: "Marketplaces, tickets, holidays, rentals, pets and charity giving.",
	},
	{
		id: "authority-imposters",
		group: "Group F — Authority imposters",
		label: "Government, utilities and fake tools",
		description: "Tax, council, energy and licensing messages, plus fake AI apps and malicious downloads.",
	},
];
