import type { CourseView } from "./types";

export const STARTER_PROMPTS = [
	"I'm a complete beginner — where do I start?",
	"When is the next in-person session?",
	"How do I spot AI scams or dodgy links?",
	"How do I book a class or ask a question?",
];

export interface ArticleContext {
	title: string;
	category: string;
	summary: string;
	url?: string;
}

/** Keep a page's article context short and safe before it reaches the prompt. */
export function sanitiseArticle(input: unknown): ArticleContext | null {
	if (typeof input !== "object" || input === null) return null;
	const record = input as Record<string, unknown>;
	const title = typeof record.title === "string" ? record.title.trim().slice(0, 180) : "";
	const category =
		typeof record.category === "string" ? record.category.trim().slice(0, 80) : "";
	const summary =
		typeof record.summary === "string" ? record.summary.trim().slice(0, 600) : "";
	const url =
		typeof record.url === "string" && record.url.startsWith("/")
			? record.url.slice(0, 200)
			: undefined;
	if (!title || !category || !summary) return null;
	return { title, category, summary, ...(url ? { url } : {}) };
}

export interface ChatMessage {
	role: "user" | "assistant";
	content: string;
}

/** Keep only the last few user/assistant turns, trimmed to a sane length. */
export function sanitiseMessages(input: unknown): ChatMessage[] {
	if (!Array.isArray(input)) return [];
	return input
		.filter(
			(item): item is ChatMessage =>
				typeof item === "object" &&
				item !== null &&
				((item as ChatMessage).role === "user" ||
					(item as ChatMessage).role === "assistant") &&
				typeof (item as ChatMessage).content === "string",
		)
		.map((item) => ({
			role: item.role,
			content: item.content.trim().slice(0, 1000),
		}))
		.filter((item) => item.content.length > 0)
		.slice(-8);
}

export interface ChatLink {
	label: string;
	href: string;
}

export interface FallbackAnswer {
	reply: string;
	links: ChatLink[];
}

const CONTACT_LINK: ChatLink = {
	label: "Email hello@openmind.foundation",
	href: "mailto:hello@openmind.foundation",
};

/** Plain-text grounding for the model and for the no-key fallback. */
export function buildKnowledge(courses: CourseView[]): string {
	const courseLines = courses
		.map(
			(course) =>
				`- ${course.title} (${course.level}, ${course.pathway}${
					course.duration ? `, ${course.duration}` : ""
				}): ${course.summary}`,
		)
		.join("\n");

	return [
		"OpenMind™ Foundation teaches practical AI skills and online safety in plain English.",
		"Community group sessions are free. Workplace workshops can be paid online.",
		"",
		"Courses:",
		courseLines || "- Courses are listed at /courses",
		"",
		"Pathways: everyday basics; practical skills for work; teaching and community groups (/pathways).",
		"AI tool directory: plain-English notes on tools, cost and privacy (/tools).",
		"Scam checker: four realistic messages and the warning signs (/scam-checker).",
		"News and explainers: /news. Cheat sheets: /cheat-sheets. Glossary: /glossary.",
		"Booking: /book. Community sessions are arranged on request; there is no published",
		"calendar of fixed dates, so never invent a date or venue. Workplace workshops can",
		"be paid online; community sessions are booked by email.",
		"Contact: hello@openmind.foundation.",
	].join("\n");
}

/** Short, keyword-grounded answer used when no model is configured. */
export function fallbackReply(
	message: string,
	courses: CourseView[],
	article?: ArticleContext | null,
): FallbackAnswer {
	const text = message.toLowerCase();

	if (
		article &&
		/(this article|key points|jargon|plain english|mean for me|mean for people|what does .* mean|what should i do next|summary|takeaway|try first|use this)/.test(
			text,
		)
	) {
		return {
			reply: `This article is about "${article.title}". In short: ${article.summary} If a term is unclear, ask me to explain it in plain English.`,
			links: [
				...(article.url
					? [{ label: "Back to the article", href: article.url }]
					: []),
				{ label: "Open the glossary", href: "/glossary" },
			],
		};
	}

	if (
		/(scam|phish|dodgy|fake|suspicious|link|text message|whatsapp|fraud)/.test(
			text,
		)
	) {
		return {
			reply:
				"Pause before you click. Three quick checks: who is really asking, why the rush, and what they want (money, codes, card details or a click). If any of those feel off, stop. Our two-minute Scam Checker walks through four real-looking messages.",
			links: [
				{ label: "Try the Scam Checker", href: "/scam-checker" },
				{ label: "Scam cheat sheet", href: "/cheat-sheets" },
			],
		};
	}

	if (
		/(in.person|session|workshop|date|when|venue|calendar|near me)/.test(text)
	) {
		return {
			reply:
				"We do not keep a public calendar of fixed dates. Sessions are arranged with each group, in person or online, so tell us roughly where you are and what you need and we will suggest a date. Community sessions are free.",
			links: [
				{ label: "Book a class", href: "/book" },
				{ label: "For educators", href: "/for-educators" },
			],
		};
	}

	if (/(book|class|enrol|enroll|sign up|contact|email|question)/.test(text)) {
		return {
			reply:
				"Happy to point you the right way. Community sessions are free and booked by email; workplace workshops can be paid online. If your question is personal, email us and a person will reply, usually within two working days.",
			links: [
				{ label: "Book a class", href: "/book" },
				{ label: "Email hello@openmind.foundation", href: "mailto:hello@openmind.foundation" },
			],
		};
	}

	if (/(beginner|start|first|new|basics|where do i|overwhelm)/.test(text)) {
		const first = courses.find((course) => course.pathway === "everyday");
		return {
			reply:
				"Start small — that is the whole idea. The first course is short lessons you can finish over a cup of tea, and nothing assumes you have done this before. If you would rather see the options first, the pathways page groups everything by what you want to do.",
			links: [
				{
					label: first ? `Start: ${first.title}` : "Browse courses",
					href: "/courses",
				},
				{ label: "See the pathways", href: "/pathways" },
			],
		};
	}

	if (/(tool|app|chatgpt|recommend|which ai|software)/.test(text)) {
		return {
			reply:
				"The tool directory explains what each tool does, what it costs and what not to put into it. Nobody pays to be listed, and every entry has a safety note.",
			links: [{ label: "Browse the tool directory", href: "/tools" }],
		};
	}

	if (/(news|update|policy|research)/.test(text)) {
		return {
			reply:
				"The news section has short, plain-English explainers with a 'what it means for you' line at the end of each one.",
			links: [{ label: "Read the news", href: "/news" }],
		};
	}

	return {
		reply:
			"Hello — I can help with courses, pathways, the tool directory, scam checks and booking a class. Tell me what you are trying to do in your own words, and if it needs a person I will point you to email.",
		links: [
			{ label: "Browse courses", href: "/courses" },
			{ label: "Book a class", href: "/book" },
			CONTACT_LINK,
		],
	};
}
