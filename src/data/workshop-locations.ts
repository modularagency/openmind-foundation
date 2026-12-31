/**
 * Paid in-person workshop programme.
 *
 * Cities, indicative prices and formats are real planning information.
 * Confirmed dates and venues are not invented here: the booking flow collects
 * interest and the team emails when real dates open.
 */

export type WorkshopLocationId =
	| "inverness"
	| "edinburgh"
	| "manchester"
	| "london";

export interface WorkshopLocation {
	id: WorkshopLocationId;
	city: string;
	region: string;
	venue: string;
	venueArea: string;
	venueNote: string;
	price: number;
	weekday: number;
	weekdayLabel: string;
	times: string[];
	blurb: string;
	overview: string;
	highlights: string[];
	accessibility: string[];
	faqs: { question: string; answer: string }[];
	seoTitle: string;
	seoDescription: string;
}

export interface WorkshopSession {
	id: string;
	locationId: WorkshopLocationId;
	/** Local calendar date, YYYY-MM-DD. */
	date: string;
	start: string;
	end: string;
	venue: string;
	spots: number;
	price: number;
}

export const WORKSHOP_LOCATIONS: WorkshopLocation[] = [
	{
		id: "inverness",
		city: "Inverness",
		region: "Highlands",
		venue: "Inverness Library, Meeting Room 2",
		venueArea: "Farraline Park, Inverness",
		venueNote:
			"Venue to be confirmed. The final room is confirmed by email before payment opens.",
		price: 95,
		weekday: 4,
		weekdayLabel: "Thursdays",
		times: ["10:00"],
		blurb:
			"A calm, hands-on morning for people who would rather understand AI than avoid it.",
		overview:
			"Small-group workshops in the heart of Inverness, built for beginners and the quietly curious. Bring a laptop or use one of ours, ask the questions you think are too simple, and leave with a few habits you can actually use.",
		highlights: [
			"A plain-English tour of what AI is, what it is not, and where it turns up in an ordinary week.",
			"Guided practice with a chatbot: one useful task, one safe prompt, and the details to keep out.",
			"Time to check a real message or link together, with a calm three-question scam check.",
		],
		accessibility: [
			"Step-free access and an accessible toilet will be confirmed with the final venue.",
			"Tell us about any access needs in the booking notes and we will plan around them.",
			"Quiet breaks are built into the morning; you are welcome to step out at any point.",
		],
		faqs: [
			{
				question: "Do I need to bring a laptop?",
				answer:
					"You can bring your own, or use one of the laptops we bring. Neither is required to take part.",
			},
			{
				question: "Is it suitable for complete beginners?",
				answer:
					"Yes. The workshop starts with the words themselves and assumes no prior knowledge.",
			},
			{
				question: "What if I need to cancel?",
				answer:
					"Email us as soon as you can. Places are transferable to another date in the same city.",
			},
		],
		seoTitle: "AI Workshops in Inverness",
		seoDescription:
			"Hands-on AI workshops in Inverness: a small-group, plain-English session with time for questions. See dates, venue details and prices, then book online.",
	},
	{
		id: "edinburgh",
		city: "Edinburgh",
		region: "Scotland",
		venue: "The Melting Pot, 5 Rose Street",
		venueArea: "Edinburgh city centre",
		venueNote:
			"Venue to be confirmed. The final room is confirmed by email before payment opens.",
		price: 120,
		weekday: 2,
		weekdayLabel: "Tuesdays",
		times: ["10:00", "14:00"],
		blurb:
			"A practical half-day in the city centre, with room for the questions that come up at work.",
		overview:
			"Edinburgh workshops run in a small, friendly room near the centre. The morning and afternoon sessions cover the same core material, so choose the time that fits your day. Expect plain language, guided practice and a proper tea break.",
		highlights: [
			"Core AI literacy without the acronyms: models, prompts, limits and what to check.",
			"Work-focused practice: drafting, summarising and keeping confidential material out of a chat.",
			"A short safety walkthrough for suspicious messages, links and AI-generated images.",
		],
		accessibility: [
			"Step-free access details will be confirmed with the final venue; tell us your requirements when registering interest.",
			"An accessible toilet and a quiet breakout space are available.",
			"Let us know about sight, hearing or mobility needs and we will arrange the room accordingly.",
		],
		faqs: [
			{
				question: "Can I come with a colleague?",
				answer:
					"Yes. Book one place each, or email us if you are bringing a small team and want the session shaped around your work.",
			},
			{
				question: "Which session should I choose?",
				answer:
					"Morning and afternoon cover the same material. Pick whichever suits your travel and energy.",
			},
			{
				question: "Will there be time for my own example?",
				answer:
					"Yes. Bring a task or a message you want to work through and we will make room for it.",
			},
		],
		seoTitle: "AI Workshops in Edinburgh",
		seoDescription:
			"Plain-English AI workshops in Edinburgh city centre. Small groups, guided practice and time for questions. See upcoming dates, venue details and prices.",
	},
	{
		id: "manchester",
		city: "Manchester",
		region: "North West England",
		venue: "Federation House, 2 Federation Street",
		venueArea: "Manchester Northern Quarter",
		venueNote:
			"Venue to be confirmed. The final room is confirmed by email before payment opens.",
		price: 135,
		weekday: 3,
		weekdayLabel: "Wednesdays",
		times: ["10:00"],
		blurb:
			"A hands-on morning for community groups, small teams and anyone who learns by doing.",
		overview:
			"Manchester sessions are built around practice rather than slides. We work in small groups, try one task at a time, and leave space for the messy questions that real work throws up.",
		highlights: [
			"One complete task from start to finish: brief, prompt, check and edit.",
			"A simple workflow for keeping personal and client details out of public tools.",
			"Scam and deepfake spotting with examples you can practise on.",
		],
		accessibility: [
			"Lift and step-free details will be confirmed with the final venue.",
			"Tell us about access, dietary or quiet-space needs in the booking notes.",
			"Handouts are available in large print on request.",
		],
		faqs: [
			{
				question: "Is this for work or personal use?",
				answer:
					"Both. The examples cover everyday admin as well as workplace tasks, and you can steer the practice towards your own situation.",
			},
			{
				question: "How big is the group?",
				answer:
					"We keep workshops small, usually no more than twelve people, so there is time to help everyone.",
			},
			{
				question: "Can I pay by invoice?",
				answer:
					"Card payment is the default. If your organisation needs an invoice, email us before booking.",
			},
		],
		seoTitle: "AI Workshops in Manchester",
		seoDescription:
			"Hands-on AI workshops in Manchester for beginners, community groups and small teams. Small groups, practical exercises and clear answers. See dates and prices.",
	},
	{
		id: "london",
		city: "London",
		region: "England",
		venue: "Canada Water Library, Meeting Room 1",
		venueArea: "Canada Water, London",
		venueNote:
			"Venue to be confirmed. The final room is confirmed by email before payment opens.",
		price: 160,
		weekday: 1,
		weekdayLabel: "Mondays",
		times: ["10:00", "14:00"],
		blurb:
			"A focused half-day near Canada Water, with the same calm pace and no jargon.",
		overview:
			"London workshops run next to Canada Water station, with morning and afternoon options. The material is the same core programme: understand the tool, try a real task, and leave with checks you will actually use.",
		highlights: [
			"A beginner-friendly explanation of how chatbots produce an answer, and where they go wrong.",
			"Practice with a task you bring: an email, a plan, a summary or a message to check.",
			"Privacy and safety habits for phones, accounts and everyday browsing.",
		],
		accessibility: [
			"Step-free access will be confirmed with the final venue near Canada Water.",
			"An accessible toilet and a quiet room are available on the same floor.",
			"Tell us about access needs, dietary requirements or anything that would help you settle in.",
		],
		faqs: [
			{
				question: "Is the venue easy to reach?",
				answer:
					"The planned area is beside Canada Water station, on the Jubilee line and London Overground. The exact room is confirmed by email before payment opens.",
			},
			{
				question: "Do you run private team sessions?",
				answer:
					"Yes. Email us with your group size and the work you do, and we will suggest a format.",
			},
			{
				question: "Can I move my place to another date?",
				answer:
					"Yes, subject to space. Email us and we will move you to another London date.",
			},
		],
		seoTitle: "AI Workshops in London",
		seoDescription:
			"Small-group AI workshops in London near Canada Water. Plain-English teaching, guided practice and time for questions. See dates, venue details and prices.",
	},
];

export const locationById = (id: string | null | undefined) =>
	WORKSHOP_LOCATIONS.find((location) => location.id === id);

export const formatWorkshopPrice = (value: number) =>
	new Intl.NumberFormat("en-GB", {
		style: "currency",
		currency: "GBP",
		maximumFractionDigits: 0,
	}).format(value);
