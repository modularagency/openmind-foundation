import type { ContactKey } from "./contacts";

export type CategoryId =
	| "investment"
	| "impersonation-person"
	| "account-identity"
	| "messages-links"
	| "everyday-transactions"
	| "authority-imposters";

export type Channel =
	| "phone"
	| "sms"
	| "whatsapp"
	| "email"
	| "social"
	| "video-call"
	| "qr-code"
	| "website-app"
	| "in-person"
	| "post";

export type RiskLevel = "low-to-moderate" | "moderate-to-high" | "high";

export type PaymentMethod =
	| "bank transfer"
	| "card"
	| "crypto"
	| "gift cards"
	| "cash/courier"
	| "vouchers"
	| "none";

export type RecoveryKey =
	| "app-fraud"
	| "card-payment"
	| "crypto-gift-cash"
	| "clicked-link"
	| "card-details"
	| "shared-login"
	| "installed-software"
	| "shared-documents"
	| "sextortion";

export interface SourceRef {
	label: string;
	url: string;
	organization: string;
	tier: 1 | 2 | 3 | 4;
	lastReviewed: string;
}

export interface ScamRecord {
	id: string;
	slug: string;
	title: string;
	category: CategoryId;
	aliases: string[];
	riskLevel: RiskLevel;
	channels: Channel[];
	plainEnglishSummary: string;
	howAiChangesIt: string;
	aiTechniques?: string[];
	commonTactics: string[];
	redFlagPhrases?: string[];
	calmSignals: string[];
	greenFlags?: string[];
	urgencyModel: string;
	paymentMethods: PaymentMethod[];
	whatToDoStepByStep: string[];
	verificationScript: string;
	ukSupportAndReporting: ContactKey[];
	recoveryPath: RecoveryKey;
	affectsGroups: string[];
	seasonality?: string;
	scotlandNotes?: string;
	sources: SourceRef[];
	lastReviewed: string;
}

export interface CategoryMeta {
	id: CategoryId;
	group: string;
	label: string;
	description: string;
}
