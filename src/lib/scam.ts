export interface ScamScenario {
	id: string;
	channel: "text" | "email" | "call";
	from: string;
	body: string;
	verdict: "scam" | "genuine";
	signs: string[];
	action: string;
}

export type ScamChoice = "scam" | "genuine";

export const SCAM_SCENARIOS: ScamScenario[] = [
	{
		id: "parcel-fee",
		channel: "text",
		from: "+44 7700 900 123",
		body: "Your parcel is held at our depot. A £1.45 redelivery fee is outstanding. Pay within 12 hours or it will be returned to sender: hxxps://royalmail-redelivery.example",
		verdict: "scam",
		signs: [
			"A small fee is the hook: the next page asks for your full card details.",
			"A 12-hour deadline is there to stop you thinking.",
			"The link is not the courier's real website.",
		],
		action:
			"If you are expecting a parcel, open the courier's own app or type their address yourself. Never pay from a link in a text.",
	},
	{
		id: "new-number",
		channel: "text",
		from: "+44 7700 900 456",
		body: "Hi Mum, this is my new number. I dropped my old phone. Can you send £800 to my friend's account today? I'll explain later, please don't ring, I'm in a meeting.",
		verdict: "scam",
		signs: [
			"A new number and a request for money in the same message.",
			"Please do not ring is the giveaway: a real caller wants to be heard.",
			"Money goes to a third party you have never met.",
		],
		action:
			"Ring your child on the number you already have. If they really have changed numbers, they will not mind.",
	},
	{
		id: "hmrc-gift-cards",
		channel: "email",
		from: "refunds@hmrc-taxoffice.example",
		body: "FINAL NOTICE: you are owed a tax refund of £412.60. To release it, purchase three £100 Apple gift cards and reply with the codes. Failure to respond may result in legal action.",
		verdict: "scam",
		signs: [
			"No government department asks for gift cards, ever.",
			"Urgency plus a threat of legal action is a pressure tactic.",
			"The address imitates HMRC but is not a government domain.",
		],
		action:
			"Delete it. Check your tax position by signing in to the Government Gateway yourself, or ring HMRC on a number you look up.",
	},
	{
		id: "voice-clone",
		channel: "call",
		from: "Unknown number",
		body: "Hi Nan, it's me — I've lost my phone and I'm on a friend's. I need £600 for a taxi and a new handset. Can you send it now? Please don't tell Mum, she'll only worry.",
		verdict: "scam",
		signs: [
			"A voice can now be cloned from a few seconds of audio posted online.",
			"New number, urgent money, and a reason not to check with anyone else.",
			"Scammers ask you not to hang up, because a call back exposes them.",
		],
		action:
			"Hang up and ring the person on the number you already have for them. A real family member will not mind being checked.",
	},
	{
		id: "statement-ready",
		channel: "email",
		from: "notifications@yourbank.example",
		body: "Your monthly statement is ready to view in the app. For your security we never ask for your password or a code by email. If you were not expecting this, contact us using the number on your card.",
		verdict: "genuine",
		signs: [
			"There is no link asking you to sign in.",
			"It tells you how the bank will and will not contact you.",
			"It points you to the number on your card rather than a number in the email.",
		],
		action:
			"Still do not click anything. Open your bank's app or type the address yourself. Good habits apply even to real messages.",
	},
];

export function scoreAnswer(scenario: ScamScenario, choice: ScamChoice): boolean {
	return scenario.verdict === choice;
}

export function summarise(answers: boolean[]): {
	correct: number;
	total: number;
	message: string;
} {
	const correct = answers.filter(Boolean).length;
	const total = answers.length;

	return {
		correct,
		total,
		message:
			correct === total
				? `You spotted all ${total}. That is exactly the instinct to keep.`
				: `You spotted ${correct} of ${total}. The one you missed is worth a second look.`,
	};
}
