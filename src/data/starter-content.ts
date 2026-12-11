import type { CourseView, NewsView, ToolView } from "../lib/types";

export const STARTER_COURSES: CourseView[] = [
	{
		slug: "first-hour-ai",
		title: "Your First Hour with AI",
		summary:
			"What AI actually is, what it is not, and three ways to try it without giving away your personal details.",
		level: "beginner",
		pathway: "everyday",
		duration: "About 50 minutes",
		format: "self-paced",
		lessonCount: 5,
	},
	{
		slug: "ai-at-work",
		title: "AI at Work, Without the Hype",
		summary:
			"Drafting, summarising and tidying up dull admin — plus when to keep a human firmly in the loop.",
		level: "beginner",
		pathway: "work",
		duration: "About 40 minutes",
		format: "self-paced",
		lessonCount: 4,
	},
	{
		slug: "teaching-ai-safety",
		title: "Teaching AI Safety in Your Community",
		summary:
			"A ready-to-use session plan for libraries, community centres, unions and classrooms.",
		level: "teaching",
		pathway: "community",
		duration: "3 × 1 hour",
		format: "live-online",
		lessonCount: 3,
	},
];

export const STARTER_TOOLS: ToolView[] = [
	{
		slug: "chatgpt",
		name: "ChatGPT",
		summary:
			"A general assistant for drafting, explaining and thinking out loud. Good for a first taste, if you keep personal details out of it.",
		category: "work-productivity",
		url: "https://chatgpt.com/",
		pricing: "freemium",
		costNote: "Free tier; paid plans add newer models and more use.",
		safetyNote:
			"Never paste passwords, addresses, medical details or confidential work documents into a chat.",
	},
	{
		slug: "google-gemini",
		name: "Google Gemini",
		summary:
			"Google's assistant, built into Search and Workspace. Handy for everyday questions and summarising long emails.",
		category: "everyday-help",
		url: "https://gemini.google.com/",
		pricing: "freemium",
		costNote: "A free tier is available; extra features come with a Google plan.",
		safetyNote:
			"Check the settings for activity history before you use it for anything personal.",
	},
	{
		slug: "microsoft-copilot",
		name: "Microsoft Copilot",
		summary:
			"Microsoft's assistant, available in Windows, Edge and Office. Most useful for meeting notes and long documents.",
		category: "work-productivity",
		url: "https://copilot.microsoft.com/",
		pricing: "freemium",
		costNote: "Free for basic use; the work features need a Microsoft 365 plan.",
		safetyNote:
			"Work documents can contain other people's data. Ask before you summarise them.",
	},
	{
		slug: "canva-magic-studio",
		name: "Canva Magic Studio",
		summary:
			"Design tools with AI helpers for posters, slides and social posts. The templates do most of the work.",
		category: "images-design",
		url: "https://www.canva.com/magic-studio/",
		pricing: "freemium",
		costNote: "Free tier; some AI tools need Canva Pro.",
		safetyNote:
			"Do not upload photos of other people, especially children, without permission.",
	},
	{
		slug: "grammarly",
		name: "Grammarly",
		summary:
			"Checks spelling, grammar and tone as you type. A gentle way to get comfortable with AI in the browser.",
		category: "writing",
		url: "https://www.grammarly.com/",
		pricing: "freemium",
		costNote: "Free checks; full suggestions need a paid plan.",
		safetyNote:
			"The free browser extension reads what you type. Turn it off on banking and health sites.",
	},
	{
		slug: "perplexity",
		name: "Perplexity",
		summary:
			"A search assistant that answers in sentences and links to where the answer came from. Better than a plain chatbot for facts.",
		category: "research-study",
		url: "https://www.perplexity.ai/",
		pricing: "freemium",
		costNote: "Free searches; more Pro searches with a subscription.",
		safetyNote:
			"Sources are listed for a reason. Open at least one before you trust the summary.",
	},
	{
		slug: "notebooklm",
		name: "NotebookLM",
		summary:
			"Upload your own notes or documents and ask questions about them. Answers stay grounded in what you gave it.",
		category: "research-study",
		url: "https://notebooklm.google.com/",
		pricing: "free",
		costNote: "Free with a Google account at the time of writing.",
		safetyNote:
			"Uploads are stored in your Google account. Keep confidential documents out.",
	},
	{
		slug: "duckduckgo-ai-chat",
		name: "DuckDuckGo AI Chat",
		summary:
			"Chat with several well-known models without making an account. A low-commitment way to see what the fuss is about.",
		category: "safety-privacy",
		url: "https://duckduckgo.com/aichat",
		pricing: "free",
		costNote: "Free with daily limits.",
		safetyNote:
			"Chats are anonymised, but anything you type still leaves your device. Treat it as public.",
	},
];

export const STARTER_NEWS: NewsView[] = [
	{
		slug: "what-ai-labels-mean",
		title: "What 'AI-generated' labels actually tell you",
		standfirst:
			"A label is a start, not a guarantee. Here is what the common ones mean and where they stop being useful.",
		topic: "tools",
		readTime: "3 min read",
		publishedAt: "2026-12-06T09:00:00.000Z",
	},
	{
		slug: "phone-settings-worth-changing",
		title: "Five phone settings worth changing this week",
		standfirst:
			"Small switches that make scams harder: message filtering, two-step verification, and the one about app permissions nobody reads.",
		topic: "safety",
		readTime: "4 min read",
		publishedAt: "2026-12-02T09:00:00.000Z",
	},
	{
		slug: "why-ai-makes-things-up",
		title: "Why AI makes things up (and how to spot it)",
		standfirst:
			"Chatbots are built to produce plausible sentences, not verified facts. That explains a lot.",
		topic: "research",
		readTime: "3 min read",
		publishedAt: "2026-11-28T09:00:00.000Z",
	},
];
