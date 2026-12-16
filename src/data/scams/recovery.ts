import type { RecoveryKey } from "./types";
import type { ContactKey } from "./contacts";

export interface RecoveryFlow {
	key: RecoveryKey;
	slug: string;
	title: string;
	shortWhen: string;
	plainSummary: string;
	firstStep: string;
	steps: string[];
	rights?: string[];
	contacts: ContactKey[];
	support: ContactKey[];
	secondaryScamWarning?: string;
}

export const RECOVERY_FLOWS: RecoveryFlow[] = [
	{
		key: "app-fraud",
		slug: "paid-by-bank-transfer",
		title: "Paid by bank transfer",
		shortWhen: "Money sent by bank transfer, Faster Payments or a bank app.",
		plainSummary: "Call your bank straight away. Under the Payment Systems Regulator's rules, most victims of authorised push payment (APP) fraud are reimbursed within 5 business days.",
		firstStep: "Call your bank immediately on 159 or the number on the back of your card. Say: “I think I've been scammed. I need help stopping a payment.”",
		steps: [
			"Call your bank immediately on 159 or the number on your card.",
			"Ask them to stop the payment and recall the money.",
			"Write down the time, amount, recipient account and what you were told.",
			"Report it to Report Fraud on 0300 123 2040. In Scotland, call Police Scotland on 101.",
			"Tell someone you trust. You do not have to sort this alone.",
		],
		rights: [
			"Since 7 October 2024, UK banks must reimburse APP-fraud victims in most cases within 5 business days.",
			"The maximum reimbursement is £85,000, with a £100 excess. The excess is waived for vulnerable customers.",
			"Banks share liability for APP fraud under the Payment Systems Regulator's rules.",
			"If the bank refuses, complain to the bank first, then take the case free of charge to the Financial Ombudsman Service on 0800 023 4567.",
			"Since 7 October 2025, banks may pause a payment for up to 72 hours when fraud is suspected. A pause is protection, not a problem. Ask questions while it happens.",
		],
		contacts: ["bank-card-number", "stop-scams-159", "report-fraud", "police-scotland-101", "financial-ombudsman", "psr-app-reimbursement"],
		support: ["victim-support", "age-uk", "silver-line", "samaritans"],
		secondaryScamWarning: "Nobody legitimate cold-calls or emails offering to recover your money for a fee. That is a second scam targeting the same victim.",
	},
	{
		key: "card-payment",
		slug: "paid-by-card",
		title: "Paid by card",
		shortWhen: "Debit or credit card payment taken by a scammer.",
		plainSummary: "Contact your bank or card provider immediately. You may be able to use chargeback on a debit card, or Section 75 on a credit card purchase.",
		firstStep: "Call your bank or card provider on the number on the back of your card. Ask them to stop the card and start a chargeback or Section 75 claim.",
		steps: [
			"Call your bank or card provider on the number on your card.",
			"Cancel the card and ask for a replacement if details were shared.",
			"Explain what you bought and why the seller was not genuine.",
			"Report it to Report Fraud and keep copies of receipts and messages.",
		],
		rights: [
			"Chargeback: a debit card scheme that asks the seller's bank to reverse a payment. It can help with goods or services not received.",
			"Section 75: for credit card purchases costing £100 to £30,000, the credit provider is jointly liable if something goes wrong.",
		],
		contacts: ["bank-card-number", "report-fraud", "financial-ombudsman", "citizens-advice"],
		support: ["victim-support", "age-uk", "silver-line", "samaritans"],
		secondaryScamWarning: "Watch out for anyone who calls afterwards offering to recover your money for a fee.",
	},
	{
		key: "crypto-gift-cash",
		slug: "paid-by-crypto-gift-card-or-cash",
		title: "Paid by crypto, gift card or cash",
		shortWhen: "Payment sent in crypto, gift-card codes, vouchers or cash.",
		plainSummary: "Be honest and kind with yourself: recovery is unlikely. Report it anyway, because it helps investigations and protects others. Beware of anyone offering a guaranteed recovery.",
		firstStep: "Stop any further payment and report it to Report Fraud or Police Scotland on 101. Do not pay a recovery agent.",
		steps: [
			"Stop all contact with the scammer and do not pay any more fees or taxes.",
			"Report it to Report Fraud on 0300 123 2040. In Scotland, call Police Scotland on 101.",
			"If gift-card codes were shared, contact the card issuer straight away and tell them the codes were obtained through a scam.",
			"If crypto was sent, contact the exchange or wallet provider you used and report the wallet address.",
			"Tell your bank if card or bank details were involved.",
		],
		rights: [
			"Crypto payments are not usually reversible and crypto is not protected by FSCS.",
			"Gift cards and cash are rarely recoverable. Reporting still helps police and protects other people.",
		],
		contacts: ["report-fraud", "police-scotland-101", "bank-card-number", "fca-warning-list", "victim-support"],
		support: ["victim-support", "age-uk", "silver-line", "samaritans"],
		secondaryScamWarning: "Recovery agents who contact you first and ask for an upfront fee are a second scam. Take care not to pay them.",
	},
	{
		key: "clicked-link",
		slug: "clicked-a-link",
		title: "Clicked a link only",
		shortWhen: "You opened a suspicious link but entered no details and paid nothing.",
		plainSummary: "Close the page. If you did not enter anything or install anything, there is no urgent damage. Watch for follow-up messages.",
		firstStep: "Close the page or app. Do not enter anything. If you did enter details, treat it as one of the other recovery paths.",
		steps: [
			"Close the browser page or app.",
			"Do not download anything or call any number shown on the page.",
			"Check the organisation's official app or contact them using a number you look up yourself.",
			"Watch for follow-up messages that reference the link; they may be another scam.",
		],
		contacts: ["ncsc-scam-websites", "report-fraud", "phishing-report-email", "scam-texts-7726"],
		support: ["victim-support", "age-uk", "samaritans"],
	},
	{
		key: "card-details",
		slug: "entered-card-details",
		title: "Entered card details online",
		shortWhen: "You typed card details, CVV or bank details into a suspicious page.",
		plainSummary: "Call your bank immediately. Cancel or replace the card and check your statements for payments you do not recognise.",
		firstStep: "Call your bank on the number on the back of your card. Ask them to cancel the card and watch your account for fraud.",
		steps: [
			"Call your bank or card provider using the number on your card.",
			"Cancel or replace the card if card details were entered.",
			"Check your statements and report any unauthorised payments.",
			"Change any password you entered on the same page.",
			"Report the website to the NCSC and Report Fraud.",
		],
		contacts: ["bank-card-number", "stop-scams-159", "report-fraud", "ncsc-scam-websites", "financial-ombudsman"],
		support: ["victim-support", "age-uk", "samaritans"],
		secondaryScamWarning: "Do not accept calls from anyone offering to recover the money for a fee.",
	},
	{
		key: "shared-login",
		slug: "shared-a-password-or-login-code",
		title: "Shared a password or login code",
		shortWhen: "You gave away a password, one-time code or login approval.",
		plainSummary: "Change your email password first, because email can reset every other account. Then change other passwords, enable two-step verification or passkeys, and sign out other sessions.",
		firstStep: "From a device you trust, change your email password first. Then check email forwarding rules and signed-in devices.",
		steps: [
			"Change your email password first, then your banking and other important passwords.",
			"Change any account that used the same password.",
			"Turn on two-step verification or passkeys where you can.",
			"Check your email for forwarding rules and check signed-in devices; log out of sessions you do not recognise.",
			"Tell your bank if you shared a banking password or code.",
		],
		contacts: ["bank-card-number", "ncsc-scams-advice", "report-fraud", "platform-report", "cyber-scotland"],
		support: ["victim-support", "age-uk", "samaritans"],
	},
	{
		key: "installed-software",
		slug: "installed-software-or-gave-remote-access",
		title: "Installed software or gave remote access",
		shortWhen: "You installed AnyDesk, TeamViewer or another app, or let a stranger control your device.",
		plainSummary: "Disconnect from the internet now. Use a different trusted device to change your passwords, and tell your bank. Treat any banking password as compromised.",
		firstStep: "Disconnect the affected device from Wi-Fi or cable. Do not use it for banking or email until it has been cleaned.",
		steps: [
			"Disconnect the affected device from the internet.",
			"From a different trusted device, change your email password first, then banking and other passwords.",
			"Tell your bank that someone may have had access to your device.",
			"Follow NCSC guidance to clean the device, or ask a repairer you trust for help.",
			"Report it to Report Fraud.",
		],
		contacts: ["bank-card-number", "ncsc-scams-advice", "report-fraud", "citizens-advice", "age-uk"],
		support: ["victim-support", "age-uk", "samaritans"],
	},
	{
		key: "shared-documents",
		slug: "shared-personal-documents-or-identity-data",
		title: "Shared personal documents or identity data",
		shortWhen: "You sent a photo of a passport, driving licence, bank statement or personal details.",
		plainSummary: "Criminals can use identity data to open accounts or apply for credit. Apply for Cifas Protective Registration, check your credit files and report it.",
		firstStep: "Apply for Cifas Protective Registration (£25 for 2 years) and check your free credit reports with Experian, Equifax and TransUnion.",
		steps: [
			"Write down what you shared and when.",
			"Apply for Cifas Protective Registration on cifas.org.uk (£25 for 2 years).",
			"Check your statutory credit reports with Experian, Equifax and TransUnion for accounts or searches you do not recognise.",
			"Report it to Report Fraud and the ICO if your data has been misused.",
			"Watch for follow-up calls or emails that use the details you shared.",
		],
		contacts: ["cifas", "credit-reports", "report-fraud", "ico", "ncsc-scams-advice"],
		support: ["victim-support", "age-uk", "samaritans"],
	},
	{
		key: "sextortion",
		slug: "sextortion-and-intimate-image-threats",
		title: "Sextortion and intimate image threats",
		shortWhen: "Someone threatens to share an intimate image or video unless you pay.",
		plainSummary: "Do not pay. Do not comply with further demands. Keep evidence, report it, and tell someone. This happens to thousands of people and it will pass.",
		firstStep: "Stop the conversation. Do not pay or send more images. Keep a screenshot as evidence and tell someone you trust.",
		steps: [
			"Do not pay and do not send more images or comply with further demands.",
			"Keep screenshots of the threat and account details as evidence.",
			"Report it to Report Fraud and the platform where it happened.",
			"Under 18: use IWF Report Remove. Adults: use StopNCII.org.",
			"Contact Samaritans on 116 123 if you feel distressed or unsafe.",
		],
		contacts: ["iwf-report-remove", "stop-ncii", "report-fraud", "platform-report", "samaritans", "victim-support"],
		support: ["samaritans", "victim-support", "age-uk"],
	},
];

export function getRecoveryFlow(key: RecoveryKey): RecoveryFlow {
	return RECOVERY_FLOWS.find((flow) => flow.key === key) ?? RECOVERY_FLOWS[0];
}

export function getRecoveryFlowBySlug(slug: string): RecoveryFlow | undefined {
	return RECOVERY_FLOWS.find((flow) => flow.slug === slug);
}
