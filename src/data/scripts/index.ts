export interface VerificationScript {
	id: string;
	title: string;
	whenToUse: string;
	script: string;
	note?: string;
}

export const GOLDEN_RULE = "Never verify using contact details the contact gave you.";

export const BANK_SCRIPT: VerificationScript = {
	id: "bank",
	title: "Bank callback script",
	whenToUse: "Use when you call your bank back on the number on your card, statement or app, or dial 159.",
	script: "I'm returning a call or verifying a message about my account. My reference is [X]. I have not shared any codes or transferred money. Can you confirm whether this contact was genuine?",
	note: "Hang up first and wait for the dialling tone, or use a different phone. Some scammers keep the line open.",
};

export const SAFE_WORD_GUIDE = {
	title: "Family safe word guide",
	what: "A short phrase your family agrees in advance, so a real relative can prove who they are on the phone.",
	howToSet: [
		"Choose something memorable that is not a pet's name, nickname or anything posted publicly online.",
		"Agree it in person or on a call you started yourself. Never text it or post it on social media.",
		"Tell each person what to do if the caller cannot give the word: end the call and ring them back on their usual number.",
		"Update the word if it is ever shared by mistake or written down somewhere others can see.",
	],
	conversationScript: "I've heard about scammers using fake voices. Could we agree a private word that only we know? If someone calls asking for money and can't give it, I'll hang up and ring you back on your usual number. Would that be okay?",
	refusalScript: "If they refuse or make excuses, that is your answer. End the call. Call the person back on their usual number.",
};

export const CALLBACK_SCRIPTS: VerificationScript[] = [
	{
		id: "family",
		title: "Family member callback",
		whenToUse: "Call the person on the number already saved in your phone.",
		script: "Hi, it's [your name]. I've just had a call or message saying you were in trouble and needed money. I'm ringing your usual number to check. Are you safe and is this really you?",
		note: "If they do not answer, call another family member. Never use the new number from the message.",
	},
	{
		id: "boss",
		title: "Boss or colleague callback",
		whenToUse: "Use when you are asked to make an urgent payment or change bank details.",
		script: "I've had a message asking for an urgent payment. I'm calling you on the number I already have to confirm before I send anything. Did you ask for this?",
		note: "For business payments, verify with a second person and use two-person approval for new payees.",
	},
	{
		id: "delivery",
		title: "Delivery company callback",
		whenToUse: "When a text or email asks for a redelivery fee or a change of address.",
		script: "I've had a message about a parcel. I'm checking through your official app or website. Can you confirm whether there is a parcel for my address and whether any fee is due?",
		note: "Open the courier's own app or type their website address yourself. Do not use the link in the message.",
	},
	{
		id: "hmrc",
		title: "HMRC callback",
		whenToUse: "When a text or email mentions a tax refund, rebate or fine.",
		script: "I've received a message about tax. I'm calling the number from GOV.UK to check whether HMRC actually contacted me. Can you confirm?",
		note: "HMRC tax queries: 0300 200 3300. Forward scam texts to 60599 and emails to phishing@hmrc.gov.uk.",
	},
];

export const PRINT_SHEETS = [
	{
		id: "bank-call",
		title: "If you get a call about your bank",
		items: [
			"You can put the phone down. Genuine organisations will understand.",
			"Banks and police never ask you to move money to a 'safe account', buy crypto, withdraw cash or send a courier for your card.",
			"Hang up. Wait for the dialling tone, or use a different phone.",
			"Call the number on your bank card, your statement, your banking app, or dial 159.",
			"Say: “I think I've been scammed. I need help stopping a payment.”",
			"If a courier is on the way or someone is waiting for cash, call 999.",
			"Report it to Report Fraud on 0300 123 2040. In Scotland, call Police Scotland on 101.",
		],
	},
	{
		id: "safe-words",
		title: "Safe words",
		items: [
			"Agree a safe word with family in person. Never text it or post it online.",
			"Do not use a pet's name or anything visible on social media.",
			"A caller asking for money should be able to give the safe word.",
			"If they refuse or make excuses, end the call and ring the person back on their usual number.",
			"You can say: “If they refuse or make excuses, that is your answer.”",
		],
	},
	{
		id: "first-10-minutes",
		title: "First 10 minutes after realising",
		items: [
			"Stop paying or replying. You do not have to fix everything at once.",
			"Money sent by bank transfer: call your bank on 159 or the number on your card. Ask them to stop the payment.",
			"Card details shared: call your bank and cancel or replace the card.",
			"Password shared: change your email password first, then other accounts, from a device you trust.",
			"Remote software installed: disconnect from the internet and use a different device to change passwords.",
			"Write down what happened and keep messages as evidence.",
			"Report to Report Fraud (0300 123 2040) or Police Scotland on 101. You are not alone: Victim Support 0808 168 9111.",
		],
	},
];
