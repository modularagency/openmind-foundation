export interface ForumCategory {
	slug: string;
	title: string;
	description: string;
}

export interface ForumPost {
	author: string;
	time: string;
	content: string;
}

export interface ForumThread {
	slug: string;
	category: string;
	title: string;
	excerpt: string;
	author: string;
	lastActivity: string;
	posts: ForumPost[];
}

export const forumCategories: ForumCategory[] = [
	{
		slug: "getting-started",
		title: "Getting Started & Nervous Questions",
		description:
			"No such thing as a silly question here. Ask about your first step, or say hello.",
	},
	{
		slug: "scams-safety",
		title: "Spot Scams & Stay Safe",
		description:
			"Share a suspicious message, check a link, or talk through what happened.",
	},
	{
		slug: "everyday",
		title: "Everyday Work & Home Ideas",
		description:
			"Small, practical uses for AI at home, in admin, or in a small business.",
	},
	{
		slug: "course-discussions",
		title: "Course Discussions",
		description:
			"Questions and notes from the courses, and ideas for running a session.",
	},
];

export const forumThreads: ForumThread[] = [
	{
		slug: "where-do-i-actually-start",
		category: "getting-started",
		title: "I've never used AI. Where do I actually start?",
		excerpt:
			"I keep reading that I should learn this, but every guide assumes I already know the words. What is a genuinely first step?",
		author: "Margaret",
		lastActivity: "2 days ago",
		posts: [
			{
				author: "Margaret",
				time: "4 days ago",
				content:
					"I keep reading that I should learn this, but every guide assumes I already know the words. What is a genuinely first step that will not waste my afternoon?",
			},
			{
				author: "Sam",
				time: "3 days ago",
				content:
					"Start with the first course. It is short, and lesson one is just what AI is and is not. No account needed to read it. You can stop after ten minutes and come back.",
			},
			{
				author: "Margaret",
				time: "2 days ago",
				content:
					"Thank you. I did lesson one. I think I had been expecting something more complicated.",
			},
		],
	},
	{
		slug: "is-it-normal-to-feel-behind",
		category: "getting-started",
		title: "Is it normal to feel behind with all of this?",
		excerpt:
			"Everyone at work talks about prompts and models and I nod along. I would rather admit it here than in a meeting.",
		author: "Priya",
		lastActivity: "5 days ago",
		posts: [
			{
				author: "Priya",
				time: "6 days ago",
				content:
					"Everyone at work talks about prompts and models and I nod along. I would rather admit it here than in a meeting. Is anyone else in the same place?",
			},
			{
				author: "Tom",
				time: "5 days ago",
				content:
					"Completely normal. The words change every month. The useful skills are much older: check the source, keep private things private, and ask a person when it matters.",
			},
		],
	},
	{
		slug: "parcel-fee-text",
		category: "scams-safety",
		title: "A text about a parcel fee — is this a scam?",
		excerpt:
			"Royal Mail, £1.45, twelve hours to pay. It looked almost real until I slowed down.",
		author: "Elaine",
		lastActivity: "1 day ago",
		posts: [
			{
				author: "Elaine",
				time: "2 days ago",
				content:
					"A text said my parcel was held and I needed to pay £1.45 within twelve hours. The link looked close to the real one but not quite.",
			},
			{
				author: "Sam",
				time: "1 day ago",
				content:
					"Classic. Small fee, short deadline, link in the message. If you are expecting a parcel, open the courier's own app and check there. Never pay from the link.",
			},
		],
	},
	{
		slug: "checking-ai-photos",
		category: "scams-safety",
		title: "How do I check if a photo is AI-generated?",
		excerpt:
			"Some images are obvious. The realistic ones worry me more, especially in family group chats.",
		author: "Derek",
		lastActivity: "6 days ago",
		posts: [
			{
				author: "Derek",
				time: "1 week ago",
				content:
					"Some images are obvious. The realistic ones worry me more, especially in family group chats. Is there a simple check?",
			},
			{
				author: "Aisha",
				time: "6 days ago",
				content:
					"Ask where it came from before you judge the picture. Hands, text and reflections still give some away, but the source is more reliable than the pixels.",
			},
		],
	},
	{
		slug: "letter-without-sounding-like-a-robot",
		category: "everyday",
		title: "Using AI to write a letter without sounding like a robot",
		excerpt:
			"I needed to complain to a council and did not want it to read as if a machine wrote it.",
		author: "Joan",
		lastActivity: "3 days ago",
		posts: [
			{
				author: "Joan",
				time: "4 days ago",
				content:
					"I needed to complain to a council and did not want it to read as if a machine wrote it. I used it for a first draft and then rewrote every sentence in my own words.",
			},
			{
				author: "Marcus",
				time: "3 days ago",
				content:
					"That is the way. Use it for structure and the boring opening, then put the facts and the feeling back yourself.",
			},
		],
	},
	{
		slug: "small-task-saved-time",
		category: "everyday",
		title: "What's one small task AI actually saved you time on?",
		excerpt:
			"Not the big promises. The tiny, slightly dull task you were putting off.",
		author: "Hannah",
		lastActivity: "4 days ago",
		posts: [
			{
				author: "Hannah",
				time: "5 days ago",
				content:
					"Not the big promises. The tiny, slightly dull task you were putting off. For me it was turning a page of notes into a tidy shopping list with the amounts grouped.",
			},
			{
				author: "Tom",
				time: "4 days ago",
				content:
					"Summarising a long email chain into three bullet points before a call. It still needed checking, but it got me started.",
			},
		],
	},
	{
		slug: "first-hour-course-thread",
		category: "course-discussions",
		title: "Course discussion: Your First Hour with AI",
		excerpt:
			"A place for questions from the first course. Spoilers are fine; confusion is welcome.",
		author: "Open Mind team",
		lastActivity: "1 day ago",
		posts: [
			{
				author: "Open Mind team",
				time: "1 week ago",
				content:
					"Use this thread for anything from the first course. If a lesson did not make sense, say which one and we will try again in different words.",
			},
			{
				author: "Margaret",
				time: "1 day ago",
				content:
					"Lesson three was the useful one for me. I had not thought about the difference between a fluent answer and a checked one.",
			},
		],
	},
	{
		slug: "running-a-community-session",
		category: "course-discussions",
		title: "Teaching a session for a community group — tips?",
		excerpt:
			"I am running an hour at our library next month. What works when people arrive suspicious?",
		author: "Ruth",
		lastActivity: "3 days ago",
		posts: [
			{
				author: "Ruth",
				time: "4 days ago",
				content:
					"I am running an hour at our library next month. What works when people arrive suspicious, or only came because a friend brought them?",
			},
			{
				author: "Open Mind team",
				time: "3 days ago",
				content:
					"Start with a scam example rather than a definition. Everyone has an opinion about a dodgy text, and it gives the room something concrete to talk about. Leave the jargon until the end.",
			},
		],
	},
];

export const replyCount = (thread: ForumThread) =>
	Math.max(0, thread.posts.length - 1);

export const threadsForCategory = (category: string) =>
	forumThreads.filter((thread) => thread.category === category);

export const getForumCategory = (slug: string) =>
	forumCategories.find((category) => category.slug === slug);

export const getForumThread = (slug: string) =>
	forumThreads.find((thread) => thread.slug === slug);
