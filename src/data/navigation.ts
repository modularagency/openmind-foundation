export interface MegaMenuLink {
	title: string;
	description: string;
	href: string;
}

export interface MegaMenu {
	id: string;
	label: string;
	/** Shorter label for the desktop bar when the full name is too wide. */
	navLabel?: string;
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
				title: "Ideas in action",
				description: "Six grounded ways people use AI in ordinary life.",
				href: "/examples",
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
			{
				title: "Top Repos",
				description: "Curated repositories for agent workflows, design and local AI.",
				href: "/repos",
			},
		],
		note: "Repositories are chosen for practical use, not star-count theatre.",
	},
	{
		id: "pathways",
		label: "Pathways",
		title: "A route through the courses",
		href: "/pathways",
		cta: "See all pathways",
		items: [
			{
				title: "Starting out at home",
				description: "The basics, at your own pace, from the very first prompt.",
				href: "/courses/first-hour-ai",
			},
			{
				title: "Practical work and admin",
				description: "Drafting, summarising and keeping work confidential.",
				href: "/courses/ai-at-work",
			},
			{
				title: "Community and group hosts",
				description: "A ready-to-run session for libraries and classrooms.",
				href: "/courses/teaching-ai-safety",
			},
			{
				title: "Prompts and cheat sheets",
				description: "Copy-and-adapt prompts for everyday tasks.",
				href: "/prompts",
			},
		],
	},
	{
		id: "community",
		label: "Community & Impact",
		navLabel: "Community",
		title: "Community and impact",
		href: "/community-and-impact",
		cta: "Our community",
		items: [
			{
				title: "Local sessions",
				description: "In-person workshops and meetups across the Highlands and beyond.",
				href: "/workshops",
			},
			{
				title: "Community partners",
				description: "Libraries, community centres and workplaces we run sessions with.",
				href: "/for-educators",
			},
			{
				title: "Real stories and guides",
				description: "Plain-English news, explainers and learner stories.",
				href: "/news",
			},
			{
				title: "About the foundation",
				description: "Who runs it, how it is funded, and what we stand for.",
				href: "/about",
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
				title: "Inspiration",
				description: "A calm shelf of music, images and words for harder days.",
				href: "/inspiration",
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
		note: "A personal shelf, kept small on purpose.",
	},
];
