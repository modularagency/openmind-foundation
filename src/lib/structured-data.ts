import { absoluteUrl } from "./site";

export type JsonLdNode = Record<string, unknown>;

const cleanTitle = (title: string, siteTitle: string) =>
	title
		.replace(/\s+/g, " ")
		.trim()
		.replace(/(?:\s*[—–|-]\s*OpenMind™?\s*Foundation)+\s*$/gi, "")
		.trim() || siteTitle;

/** The single organisation node reused by every page graph. */
export function educationalOrganizationNode(
	siteUrl: string,
	siteTitle = "OpenMind™ Foundation",
): JsonLdNode {
	return {
		"@type": "EducationalOrganization",
		"@id": `${siteUrl}/#organization`,
		name: siteTitle,
		alternateName: "OpenMind Foundation",
		url: `${siteUrl}/`,
		logo: absoluteUrl("/icon-512.png", siteUrl),
		description:
			"Plain-English AI literacy and digital safety learning for everyday life and work. Courses are free forever; paid workshops help fund community sessions.",
		founder: {
			"@type": "Person",
			name: "John Douglas MacKay",
		},
		address: {
			"@type": "PostalAddress",
			addressLocality: "Inverness",
			addressRegion: "Scottish Highlands",
			addressCountry: "GB",
		},
		areaServed: {
			"@type": "Country",
			name: "United Kingdom",
		},
		email: "hello@openmind.foundation",
		knowsAbout: [
			"AI literacy",
			"Online safety",
			"Scam awareness",
			"Digital privacy",
		],
	};
}

const ANCESTOR_LABELS: Record<string, string> = {
	about: "About",
	accessibility: "Accessibility",
	ask: "Ask Andromeda",
	"ask-andromeda": "Ask Andromeda",
	"cheat-sheets": "AI Cheat Sheets",
	"community-and-impact": "Community, Impact and Partners",
	contact: "Contact",
	courses: "Courses",
	examples: "Everyday AI Examples",
	"for-educators": "For Educators",
	forum: "Community Forum",
	glossary: "AI Glossary",
	guides: "Guides",
	"knowledge-base": "AI Knowledge Base",
	news: "OpenMind™ News",
	pathways: "Learning Pathways",
	privacy: "Privacy Policy",
	prompts: "AI Prompt Guide",
	repos: "AI Repositories",
	"scam-checker": "Scam Checker",
	tools: "AI Tools Directory",
	workshops: "Workshops",
	book: "Book a Class",
};

const humanise = (segment: string) =>
	segment
		.split("-")
		.filter(Boolean)
		.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
		.join(" ");

/** BreadcrumbList for every non-root route. */
export function breadcrumbNode(
	pathname: string,
	pageTitle: string,
	siteUrl: string,
	siteTitle = "OpenMind™ Foundation",
): JsonLdNode | null {
	const segments = pathname
		.replace(/\/+$/, "")
		.split("/")
		.filter(Boolean);
	if (segments.length === 0) return null;

	const items: JsonLdNode[] = [
		{
			"@type": "ListItem",
			position: 1,
			name: "Home",
			item: `${siteUrl}/`,
		},
	];

	segments.forEach((segment, index) => {
		const path = `/${segments.slice(0, index + 1).join("/")}`;
		const isLast = index === segments.length - 1;
		const label = isLast
			? cleanTitle(pageTitle, siteTitle)
			: (ANCESTOR_LABELS[segment] ?? humanise(segment));
		items.push({
			"@type": "ListItem",
			position: index + 2,
			name: label,
			item: absoluteUrl(path, siteUrl),
		});
	});

	return {
		"@type": "BreadcrumbList",
		"@id": `${absoluteUrl(pathname, siteUrl)}#breadcrumb`,
		itemListElement: items,
	};
}

export function courseNode(input: {
	name: string;
	description: string;
	url: string;
	siteUrl: string;
	level?: string;
	format?: string;
	duration?: string;
	priceLabel?: string;
	teaches?: string[];
}): JsonLdNode {
	const mode =
		input.format === "in-person"
			? "onsite"
			: input.format === "online"
				? "online"
				: "online";
	return {
		"@type": "Course",
		"@id": `${input.url}#course`,
		name: input.name,
		description: input.description,
		url: input.url,
		inLanguage: "en-GB",
		provider: {
			"@type": "EducationalOrganization",
			"@id": `${input.siteUrl}/#organization`,
			name: "OpenMind™ Foundation",
			url: `${input.siteUrl}/`,
		},
		...(input.level ? { educationalLevel: input.level } : {}),
		...(input.teaches && input.teaches.length > 0
			? { teaches: input.teaches }
			: {}),
		...(input.priceLabel && /free/i.test(input.priceLabel)
			? { offers: { "@type": "Offer", price: 0, priceCurrency: "GBP", description: input.priceLabel } }
			: {}),
		hasCourseInstance: [
			{
				"@type": "CourseInstance",
				courseMode: mode,
				location: {
					"@type": "VirtualLocation",
					url: input.url,
				},
				...(input.duration ? { courseWorkload: input.duration } : {}),
				inLanguage: "en-GB",
			},
		],
	};
}

export function newsArticleNode(input: {
	headline: string;
	description: string;
	url: string;
	image?: string;
	datePublished?: string;
	dateModified?: string;
	siteUrl: string;
	section?: string;
}): JsonLdNode {
	return {
		"@type": "NewsArticle",
		"@id": `${input.url}#article`,
		headline: input.headline,
		description: input.description,
		url: input.url,
		mainEntityOfPage: { "@type": "WebPage", "@id": input.url },
		inLanguage: "en-GB",
		...(input.image ? { image: [input.image] } : {}),
		...(input.datePublished ? { datePublished: input.datePublished } : {}),
		...(input.dateModified
			? { dateModified: input.dateModified }
			: input.datePublished
				? { dateModified: input.datePublished }
				: {}),
		...(input.section ? { articleSection: input.section } : {}),
		author: {
			"@type": "Organization",
			"@id": `${input.siteUrl}/#organization`,
			name: "OpenMind™ Foundation",
		},
		publisher: {
			"@type": "EducationalOrganization",
			"@id": `${input.siteUrl}/#organization`,
			name: "OpenMind™ Foundation",
			logo: {
				"@type": "ImageObject",
				url: absoluteUrl("/icon-512.png", input.siteUrl),
			},
		},
	};
}

export function faqPageNode(
	url: string,
	items: Array<{ question: string; answer: string }>,
): JsonLdNode {
	return {
		"@type": "FAQPage",
		"@id": `${url}#faq`,
		mainEntity: items.map((item) => ({
			"@type": "Question",
			name: item.question,
			acceptedAnswer: {
				"@type": "Answer",
				text: item.answer,
			},
		})),
	};
}
