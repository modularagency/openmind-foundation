/**
 * Community forum content and location data.
 *
 * The forum is an editorial preview: discussions, areas and venues live here so
 * the page can filter, search and open threads without a database. Copy stays
 * plain English and never asks anyone to share personal details.
 */

export interface ForumCategory {
	slug: string;
	title: string;
	shortTitle: string;
	description: string;
}

export interface ForumArea {
	slug: string;
	name: string;
	shortName: string;
	description: string;
	/** Towns, regions, postcode fragments and venue words used by area search. */
	keywords: string[];
	towns: string[];
	image: string;
	alt: string;
}

export interface ForumReply {
	author: string;
	role: string;
	time: string;
	content: string;
	helpful: number;
}

export interface ForumThread {
	slug: string;
	topic: string;
	area: string;
	venue: string;
	title: string;
	excerpt: string;
	body: string;
	author: string;
	role: string;
	createdAt: string;
	lastActivity: string;
	/** Lower is more recent; used by the Latest sort. */
	updated: number;
	tags: string[];
	pinned?: boolean;
	solved?: boolean;
	helpful: number;
	replies: ForumReply[];
}

export const forumCategories: ForumCategory[] = [
	{
		slug: "getting-started",
		title: "Getting Started",
		shortTitle: "Getting Started",
		description:
			"Ask about your first step with AI and digital safety, or introduce yourself.",
	},
	{
		slug: "local-sessions",
		title: "Local Sessions and Venues",
		shortTitle: "Local Sessions",
		description:
			"Find a session near you, ask about a venue, or arrange a meetup with other learners.",
	},
	{
		slug: "scams-safety",
		title: "Scams and Safety",
		shortTitle: "Scams and Safety",
		description:
			"Share a suspicious message, check a link, or talk through what happened.",
	},
	{
		slug: "everyday-work",
		title: "Everyday Work",
		shortTitle: "Everyday Work",
		description:
			"Small, practical uses for AI at home, in admin, or in a small business.",
	},
	{
		slug: "educators-hosts",
		title: "Educators and Hosts",
		shortTitle: "Educators and Hosts",
		description:
			"Questions and notes from people running sessions in libraries, classrooms and halls.",
	},
];

/** Older links and bookmarks still resolve to a current topic. */
export const forumCategoryAliases: Record<string, string> = {
	everyday: "everyday-work",
	"course-discussions": "educators-hosts",
};

export const forumAreas: ForumArea[] = [
	{
		slug: "inverness-highland",
		name: "Inverness & Highland Hubs",
		shortName: "Inverness & Highland",
		description:
			"Library sessions, village halls and meetups across Inverness, Nairn, Moray and the west coast.",
		keywords: [
			"inverness",
			"highland",
			"highlands",
			"nairn",
			"elgin",
			"moray",
			"aviemore",
			"fort william",
			"dingwall",
			"beauly",
			"ullapool",
			"skye",
			"loch ness",
			"iv1",
			"iv2",
			"iv3",
			"iv4",
			"iv5",
			"iv6",
			"iv7",
			"library",
			"community centre",
		],
		towns: ["Inverness", "Nairn", "Elgin", "Aviemore", "Fort William"],
		image: "/images/editorial/workshops-session.avif",
		alt: "A lively community workshop around a table against a tangerine backdrop.",
	},
	{
		slug: "edinburgh-central-belt",
		name: "Edinburgh & Central Belt",
		shortName: "Edinburgh & Central",
		description:
			"City libraries, union rooms and evening groups from Edinburgh across to Glasgow and Stirling.",
		keywords: [
			"edinburgh",
			"central belt",
			"glasgow",
			"stirling",
			"falkirk",
			"livingston",
			"linlithgow",
			"perth",
			"eh1",
			"eh2",
			"eh3",
			"eh4",
			"eh5",
			"eh6",
			"eh7",
			"eh8",
			"eh9",
			"eh10",
			"eh11",
			"eh12",
			"g1",
			"g2",
			"g3",
			"library",
			"union",
		],
		towns: ["Edinburgh", "Glasgow", "Stirling", "Falkirk", "Livingston"],
		image: "/images/editorial/educators-group.avif",
		alt: "A facilitator speaking to a seated group against a marigold backdrop.",
	},
	{
		slug: "online-remote",
		name: "Online & Remote Sessions",
		shortName: "Online & Remote",
		description:
			"Video sessions, phone help and quiet at-home learning for anyone who cannot travel.",
		keywords: [
			"online",
			"remote",
			"video",
			"zoom",
			"teams",
			"phone",
			"anywhere",
			"at home",
			"internet",
			"evening",
		],
		towns: ["Video", "Phone", "At home", "Evening"],
		image: "/images/editorial/course-community.avif",
		alt: "A small group around a table with notebooks against a crimson backdrop.",
	},
	{
		slug: "community-venues",
		name: "Community Venues & Partners",
		shortName: "Venues & Partners",
		description:
			"Libraries, community centres, museums and partner organisations that host sessions.",
		keywords: [
			"venue",
			"venues",
			"library",
			"libraries",
			"community centre",
			"village hall",
			"hall",
			"museum",
			"partner",
			"room",
			"hub",
			"host",
		],
		towns: ["Libraries", "Community centres", "Village halls", "Museums"],
		image: "/images/editorial/knowledge-partners.avif",
		alt: "Three people with lanyards talking around a table against a berry backdrop.",
	},
];

export const forumThreads: ForumThread[] = [
	{
		slug: "where-do-i-actually-start",
		topic: "getting-started",
		area: "inverness-highland",
		venue: "Inverness Library",
		title: "I've never used AI. Where do I actually start?",
		excerpt:
			"I keep reading that I should learn this, but every guide assumes I already know the words. What is a genuinely first step?",
		body: "I keep reading that I should learn this, but every guide assumes I already know the words. What is a genuinely first step that will not waste my afternoon? I would rather ask here than pretend in a meeting.",
		author: "Margaret",
		role: "Learner",
		createdAt: "4 days ago",
		lastActivity: "2 days ago",
		updated: 2,
		tags: ["first step", "beginners", "no account"],
		pinned: true,
		helpful: 24,
		replies: [
			{
				author: "Sam",
				role: "Host",
				time: "3 days ago",
				content:
					"Start with the first course. It is short, and lesson one is just what AI is and is not. No account needed to read it. You can stop after ten minutes and come back.",
				helpful: 12,
			},
			{
				author: "Margaret",
				role: "Learner",
				time: "2 days ago",
				content:
					"Thank you. I did lesson one. I think I had been expecting something more complicated.",
				helpful: 6,
			},
		],
	},
	{
		slug: "first-hour-course-thread",
		topic: "getting-started",
		area: "online-remote",
		venue: "Online",
		title: "Course discussion: Your First Hour with AI",
		excerpt:
			"A place for questions from the first course. Spoilers are fine; confusion is welcome.",
		body: "Use this thread for anything from the first course. If a lesson did not make sense, say which one and we will try again in different words.",
		author: "Open Mind team",
		role: "Open Mind team",
		createdAt: "1 week ago",
		lastActivity: "1 day ago",
		updated: 1,
		tags: ["course", "first hour", "questions"],
		helpful: 31,
		replies: [
			{
				author: "Margaret",
				role: "Learner",
				time: "1 day ago",
				content:
					"Lesson three was the useful one for me. I had not thought about the difference between a fluent answer and a checked one.",
				helpful: 9,
			},
			{
				author: "Aisha",
				role: "Learner",
				time: "1 day ago",
				content:
					"The bit about not pasting in a full address clicked for me. I had been doing that without thinking.",
				helpful: 7,
			},
		],
	},
	{
		slug: "is-it-normal-to-feel-behind",
		topic: "getting-started",
		area: "online-remote",
		venue: "Online",
		title: "Is it normal to feel behind with all of this?",
		excerpt:
			"Everyone at work talks about prompts and models and I nod along. I would rather admit it here than in a meeting.",
		body: "Everyone at work talks about prompts and models and I nod along. I would rather admit it here than in a meeting. Is anyone else in the same place?",
		author: "Priya",
		role: "Learner",
		createdAt: "6 days ago",
		lastActivity: "5 days ago",
		updated: 5,
		tags: ["confidence", "work", "beginners"],
		helpful: 18,
		replies: [
			{
				author: "Tom",
				role: "Member",
				time: "5 days ago",
				content:
					"Completely normal. The words change every month. The useful skills are much older: check the source, keep private things private, and ask a person when it matters.",
				helpful: 14,
			},
		],
	},
	{
		slug: "parcel-fee-text",
		topic: "scams-safety",
		area: "inverness-highland",
		venue: "Nairn",
		title: "A text about a parcel fee — is this a scam?",
		excerpt:
			"Royal Mail, £1.45, twelve hours to pay. It looked almost real until I slowed down.",
		body: "A text said my parcel was held and I needed to pay £1.45 within twelve hours. The link looked close to the real one but not quite. I did not tap it, but I want to be sure I did the right thing.",
		author: "Elaine",
		role: "Learner",
		createdAt: "2 days ago",
		lastActivity: "1 day ago",
		updated: 0,
		tags: ["text message", "parcel", "link check"],
		helpful: 27,
		solved: true,
		replies: [
			{
				author: "Sam",
				role: "Host",
				time: "1 day ago",
				content:
					"Classic. Small fee, short deadline, link in the message. If you are expecting a parcel, open the courier's own app and check there. Never pay from the link.",
				helpful: 21,
			},
			{
				author: "Elaine",
				role: "Learner",
				time: "1 day ago",
				content:
					"I checked the app and there was no parcel. Reported and deleted. Thank you both.",
				helpful: 8,
			},
		],
	},
	{
		slug: "checking-ai-photos",
		topic: "scams-safety",
		area: "online-remote",
		venue: "Online",
		title: "How do I check if a photo is AI-generated?",
		excerpt:
			"Some images are obvious. The realistic ones worry me more, especially in family group chats.",
		body: "Some images are obvious. The realistic ones worry me more, especially in family group chats. Is there a simple check that does not need special software?",
		author: "Derek",
		role: "Learner",
		createdAt: "1 week ago",
		lastActivity: "6 days ago",
		updated: 6,
		tags: ["images", "group chats", "verification"],
		helpful: 16,
		replies: [
			{
				author: "Aisha",
				role: "Member",
				time: "6 days ago",
				content:
					"Ask where it came from before you judge the picture. Hands, text and reflections still give some away, but the source is more reliable than the pixels.",
				helpful: 11,
			},
		],
	},
	{
		slug: "scam-text-from-bank",
		topic: "scams-safety",
		area: "edinburgh-central-belt",
		venue: "Stirling",
		title: "A bank text that knew my first name",
		excerpt:
			"It had my name and the last four digits of an old card. That made me pause more than the link did.",
		body: "It had my name and the last four digits of an old card. That made me pause more than the link did. I rang the number on the back of my card instead, and the bank said it was not them.",
		author: "Fiona",
		role: "Learner",
		createdAt: "3 days ago",
		lastActivity: "2 days ago",
		updated: 2,
		tags: ["bank", "phishing", "phone"],
		helpful: 19,
		replies: [
			{
				author: "Marcus",
				role: "Host",
				time: "2 days ago",
				content:
					"Ringing the number on the card is exactly right. A name and a few digits are not proof, because old data leaks. The bank will never ask for a full password on a link.",
				helpful: 13,
			},
		],
	},
	{
		slug: "letter-without-sounding-like-a-robot",
		topic: "everyday-work",
		area: "edinburgh-central-belt",
		venue: "Edinburgh Central Library",
		title: "Using AI to write a letter without sounding like a robot",
		excerpt:
			"I needed to complain to a council and did not want it to read as if a machine wrote it.",
		body: "I needed to complain to a council and did not want it to read as if a machine wrote it. I used it for a first draft and then rewrote every sentence in my own words. It still saved me an evening.",
		author: "Joan",
		role: "Learner",
		createdAt: "4 days ago",
		lastActivity: "3 days ago",
		updated: 3,
		tags: ["letters", "drafting", "plain English"],
		helpful: 22,
		replies: [
			{
				author: "Marcus",
				role: "Host",
				time: "3 days ago",
				content:
					"That is the way. Use it for structure and the boring opening, then put the facts and the feeling back yourself.",
				helpful: 10,
			},
		],
	},
	{
		slug: "small-task-saved-time",
		topic: "everyday-work",
		area: "online-remote",
		venue: "Online",
		title: "What's one small task AI actually saved you time on?",
		excerpt:
			"Not the big promises. The tiny, slightly dull task you were putting off.",
		body: "Not the big promises. The tiny, slightly dull task you were putting off. For me it was turning a page of notes into a tidy shopping list with the amounts grouped.",
		author: "Hannah",
		role: "Member",
		createdAt: "5 days ago",
		lastActivity: "4 days ago",
		updated: 4,
		tags: ["admin", "small wins", "lists"],
		helpful: 15,
		replies: [
			{
				author: "Tom",
				role: "Member",
				time: "4 days ago",
				content:
					"Summarising a long email chain into three bullet points before a call. It still needed checking, but it got me started.",
				helpful: 8,
			},
		],
	},
	{
		slug: "work-laptop-boundaries",
		topic: "everyday-work",
		area: "inverness-highland",
		venue: "Fort William",
		title: "Where do you draw the line with client notes?",
		excerpt:
			"I want the time saving without putting a client's name or figures into a chat window.",
		body: "I run a small bookkeeping business and I want the time saving without putting a client's name or figures into a chat window. What do other people do?",
		author: "Neil",
		role: "Member",
		createdAt: "2 days ago",
		lastActivity: "1 day ago",
		updated: 1,
		tags: ["confidentiality", "small business", "client work"],
		helpful: 12,
		replies: [
			{
				author: "Priya",
				role: "Member",
				time: "1 day ago",
				content:
					"I replace names with Client A and round the figures before asking for a structure. Then I put the real details back in myself.",
				helpful: 9,
			},
		],
	},
	{
		slug: "running-a-community-session",
		topic: "educators-hosts",
		area: "community-venues",
		venue: "Elgin Library",
		title: "Teaching a session for a community group — tips?",
		excerpt:
			"I am running an hour at our library next month. What works when people arrive suspicious?",
		body: "I am running an hour at our library next month. What works when people arrive suspicious, or only came because a friend brought them? I have the slides but the room is the part I am unsure about.",
		author: "Ruth",
		role: "Host",
		createdAt: "4 days ago",
		lastActivity: "3 days ago",
		updated: 3,
		tags: ["session plan", "library", "beginners"],
		helpful: 26,
		replies: [
			{
				author: "Open Mind team",
				role: "Open Mind team",
				time: "3 days ago",
				content:
					"Start with a scam example rather than a definition. Everyone has an opinion about a dodgy text, and it gives the room something concrete to talk about. Leave the jargon until the end.",
				helpful: 17,
			},
			{
				author: "Ruth",
				role: "Host",
				time: "3 days ago",
				content:
					"That worked. We spent the first fifteen minutes on one text message and the rest of the hour felt easy.",
				helpful: 6,
			},
		],
	},
	{
		slug: "village-hall-wifi",
		topic: "educators-hosts",
		area: "community-venues",
		venue: "Aviemore Village Hall",
		title: "Running a session when the hall wifi drops",
		excerpt:
			"The room is lovely but the connection is unreliable. Does anyone have a low-tech version?",
		body: "The room is lovely but the connection is unreliable. I would rather not cancel, so I am looking for a low-tech version of the first session that still feels useful.",
		author: "Callum",
		role: "Host",
		createdAt: "3 days ago",
		lastActivity: "2 days ago",
		updated: 2,
		tags: ["village hall", "wifi", "low tech"],
		helpful: 14,
		replies: [
			{
				author: "Sam",
				role: "Host",
				time: "2 days ago",
				content:
					"Print the scam examples and the prompt cards. The conversation does not need the internet; only the live demo does. If the wifi returns, show one prompt and stop there.",
				helpful: 11,
			},
		],
	},
	{
		slug: "edinburgh-library-meetup",
		topic: "local-sessions",
		area: "edinburgh-central-belt",
		venue: "Edinburgh Central Library",
		title: "Quiet beginners meetup, second Thursday",
		excerpt:
			"A small group, no slides, just questions and tea. The next one is upstairs in the reference room.",
		body: "A small group, no slides, just questions and tea. The next one is upstairs in the reference room at the Central Library. Drop in for ten minutes or stay the whole hour.",
		author: "Marta",
		role: "Host",
		createdAt: "1 week ago",
		lastActivity: "1 day ago",
		updated: 1,
		tags: ["meetup", "edinburgh", "drop in"],
		helpful: 20,
		solved: true,
		replies: [
			{
				author: "Joan",
				role: "Learner",
				time: "1 day ago",
				content:
					"I went last month and it was the first time I did not feel rushed. I will be back with a neighbour.",
				helpful: 12,
			},
		],
	},
	{
		slug: "glasgow-beginners-group",
		topic: "local-sessions",
		area: "edinburgh-central-belt",
		venue: "Glasgow",
		title: "Is there a beginners group on the Glasgow side?",
		excerpt:
			"I can travel into the city but evening sessions are easier than a full day.",
		body: "I can travel into the city but evening sessions are easier than a full day. Is there anything small and regular on the Glasgow side, or would people be interested in starting one?",
		author: "Danny",
		role: "Learner",
		createdAt: "5 days ago",
		lastActivity: "4 days ago",
		updated: 4,
		tags: ["glasgow", "evening", "group"],
		helpful: 9,
		replies: [],
	},
	{
		slug: "online-tuesday-clinic",
		topic: "local-sessions",
		area: "online-remote",
		venue: "Online",
		title: "Tuesday evening help clinic — ask anything",
		excerpt:
			"Half an hour on video, no camera needed. Bring one question and we will work through it together.",
		body: "Half an hour on video, no camera needed. Bring one question and we will work through it together. If you would rather type than speak, that is fine too.",
		author: "Open Mind team",
		role: "Open Mind team",
		createdAt: "6 days ago",
		lastActivity: "2 days ago",
		updated: 2,
		tags: ["online", "clinic", "questions"],
		helpful: 23,
		replies: [
			{
				author: "Derek",
				role: "Learner",
				time: "2 days ago",
				content:
					"I joined with the microphone off and typed my question. It was much less daunting than I expected.",
				helpful: 10,
			},
		],
	},
	{
		slug: "nairn-library-room-booking",
		topic: "local-sessions",
		area: "inverness-highland",
		venue: "Nairn Library",
		title: "Nairn library room is free on Wednesday mornings",
		excerpt:
			"The side room seats twelve and has a projector. The librarian is happy for us to use it.",
		body: "The side room seats twelve and has a projector. The librarian is happy for us to use it if we book a week ahead. Would a Wednesday morning suit anyone else?",
		author: "Elaine",
		role: "Member",
		createdAt: "3 days ago",
		lastActivity: "2 days ago",
		updated: 2,
		tags: ["nairn", "room", "booking"],
		helpful: 16,
		replies: [
			{
				author: "Callum",
				role: "Host",
				time: "2 days ago",
				content:
					"Wednesday morning works for me. I can bring the printed scam cards and a kettle.",
				helpful: 7,
			},
		],
	},
];

export type ForumThreadSummary = Omit<ForumThread, "body" | "replies"> & {
	replyCount: number;
};

/** List pages only need card fields; thread bodies and replies load on open. */
export const forumThreadSummaries: ForumThreadSummary[] = forumThreads.map(
	({ body: _body, replies, ...rest }) => ({
		...rest,
		replyCount: replies.length,
	}),
);

export const replyCount = (thread: ForumThread) => thread.replies.length;

export const threadsForCategory = (category: string) =>
	forumThreads.filter((thread) => thread.topic === category);

export const threadsForArea = (area: string) =>
	forumThreads.filter((thread) => thread.area === area);

export const getForumCategory = (slug: string) => {
	const canonical = forumCategoryAliases[slug] ?? slug;
	return forumCategories.find((category) => category.slug === canonical);
};

export const getForumArea = (slug: string) =>
	forumAreas.find((area) => area.slug === slug);

export const getForumThread = (slug: string) =>
	forumThreads.find((thread) => thread.slug === slug);

export const categoryTitle = (slug: string) =>
	getForumCategory(slug)?.title ?? "Discussion";

export const areaName = (slug: string) => getForumArea(slug)?.name ?? "Online";
