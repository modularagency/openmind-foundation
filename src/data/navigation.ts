export interface MegaMenuLink {
	title: string;
	description: string;
	href: string;
}

export interface MegaMenu {
	id: string;
	label: string;
	title: string;
	href: string;
	cta: string;
	items: MegaMenuLink[];
	/** Optional calm note that fills an odd final grid cell. */
	note?: string;
}

export const megaMenus: MegaMenu[] = [
	{
		id: "learning",
		label: "Learning",
		title: "Pick up a practical skill",
		href: "/courses",
		cta: "All courses",
		items: [
			{
				title: "Courses",
				description: "Short lessons you can finish over a cup of tea.",
				href: "/courses",
			},
			{
				title: "In-person sessions",
				description: "Hands-on days and free community meetups near you.",
				href: "/workshops",
			},
			{
				title: "Pathways",
				description: "Three routes through the courses, by what you want to do.",
				href: "/pathways",
			},
			{
				title: "Prompts",
				description: "Copy-and-adapt prompts for real everyday tasks.",
				href: "/prompts",
			},
			{
				title: "Glossary",
				description: "Every term, explained in one sentence.",
				href: "/glossary",
			},
		],
		note: "New to the words? The free first hour course takes about fifty minutes.",
	},
	{
		id: "tools-safety",
		label: "Tools & Safety",
		title: "Tools worth knowing, scams worth spotting",
		href: "/tools",
		cta: "Browse the directory",
		items: [
			{
				title: "AI Tool Directory",
				description: "Plain-English notes on tools, costs and what to keep private.",
				href: "/tools",
			},
			{
				title: "Scam Checker",
				description: "Four realistic messages and the signs that give them away.",
				href: "/scam-checker",
			},
			{
				title: "Cheat sheets",
				description: "One-page reminders you can print and keep.",
				href: "/cheat-sheets",
			},
			{
				title: "Knowledge base",
				description: "The longer answers, settings and how-tos.",
				href: "/knowledge-base",
			},
		],
	},
	{
		id: "foundation",
		label: "Foundation",
		title: "Open, transparent and local",
		href: "/for-educators",
		cta: "For educators",
		items: [
			{
				title: "About",
				description: "Who runs the foundation and how it is funded.",
				href: "/about",
			},
			{
				title: "For educators",
				description: "Ready-to-run sessions for groups and classrooms.",
				href: "/for-educators",
			},
			{
				title: "News",
				description: "Plain-English updates, without the waffle.",
				href: "/news",
			},
			{
				title: "Community forum",
				description: "Ask a beginner question, or share what worked.",
				href: "/forum",
			},
			{
				title: "Book a class",
				description: "Free sessions for your group or workplace.",
				href: "/book",
			},
			{
				title: "Contact",
				description: "Ask a question or tell us about a problem.",
				href: "/contact",
			},
		],
	},
];
