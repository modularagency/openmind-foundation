export type Pathway = "everyday" | "work" | "community";
export type CourseLevel = "beginner" | "confident" | "teaching";
export type ToolCategory =
	| "writing-admin"
	| "research-factcheck"
	| "images-design"
	| "video-audio"
	| "meetings-notes"
	| "coding-web"
	| "learning-accessibility"
	| "privacy-local"
	| "safety-scams";
export type NewsTopic =
	| "safety-scams"
	| "everyday-tools"
	| "work-skills"
	| "policy-society"
	| "guide";
export type CourseFormat = "self-paced" | "online" | "in-person";
export type ToolPricing = "free" | "freemium" | "paid" | "open-source";

/** What a tool asks of you before it will work. */
export type ToolPrivacy = "no-account" | "account-required" | "local";

/** A module doubles as a bite-sized lesson in the learner checklist. */
export interface CourseLesson {
	title: string;
	summary?: string;
	outcome?: string;
	guide?: string;
	exercise?: string;
	tip?: string;
}

export interface CourseView {
	slug: string;
	title: string;
	summary: string;
	level: CourseLevel;
	pathway: Pathway;
	duration: string;
	format: CourseFormat;
	lessonCount: number;
	sessionDates?: string;
	whoFor?: string;
	outcomes?: unknown[];
	modules?: CourseLesson[];
	priceLabel?: string;
	pricingNote?: string;
	nextStep?: string;
	bundle?: boolean;
	stripeLink?: string;
	stripeRef?: string;
	body?: unknown[];
}

export interface ToolView {
	slug: string;
	name: string;
	summary: string;
	category: ToolCategory;
	url: string;
	/** Hostname derived from the URL, used for the tool icon. */
	domain: string;
	pricing: ToolPricing;
	costNote?: string;
	safetyNote?: string;
	/** Plain search keywords, for example "email", "translation", "local". */
	tags: string[];
	/** Account or device requirement, shown as a short note on the card. */
	privacy?: ToolPrivacy;
	/** One practical example of what someone might use it for. */
	bestFor?: string;
	/** Highlight this tool when the directory first loads. */
	featured?: boolean;
}

/** One entry in the curated catalogue that seeds the directory. */
export interface ToolCatalogueEntry {
	slug: string;
	name: string;
	url: string;
	category: ToolCategory;
	tags: string[];
	summary: string;
	pricing: ToolPricing;
	privacy: ToolPrivacy;
	bestFor: string;
	safetyNote?: string;
	featured?: boolean;
}

export interface NewsImage {
	src: string;
	alt: string;
	caption?: string;
	width?: number;
	height?: number;
}

export interface NewsView {
	slug: string;
	title: string;
	standfirst: string;
	topic: NewsTopic;
	image?: NewsImage;
	keywords?: string[];
	readTime?: string;
	publishedAt?: string;
	body?: unknown[];
	whatHappened?: string;
	whyItMatters?: string;
	takeaway?: string;
	featured?: boolean;
}

export const PATHWAY_LABELS: Record<Pathway, string> = {
	everyday: "Everyday basics",
	work: "Practical skills for work",
	community: "Teaching and community",
};

export const COURSE_LEVEL_LABELS: Record<CourseLevel, string> = {
	beginner: "Beginner",
	confident: "Getting confident",
	teaching: "For teachers",
};

export const COURSE_FORMAT_LABELS: Record<CourseFormat, string> = {
	"self-paced": "Self-paced",
	online: "Online",
	"in-person": "In person",
};

export const TOOL_CATEGORIES: ToolCategory[] = [
	"writing-admin",
	"research-factcheck",
	"images-design",
	"video-audio",
	"meetings-notes",
	"coding-web",
	"learning-accessibility",
	"privacy-local",
	"safety-scams",
];

export const TOOL_CATEGORY_LABELS: Record<ToolCategory, string> = {
	"writing-admin": "Writing & everyday admin",
	"research-factcheck": "Research & fact-checking",
	"images-design": "Images & design",
	"video-audio": "Video, audio & voice",
	"meetings-notes": "Meetings & notes",
	"coding-web": "Coding & automation",
	"learning-accessibility": "Learning & accessibility",
	"privacy-local": "Privacy & open source",
	"safety-scams": "Scams & safety",
};

export const TOOL_PRIVACY_LABELS: Record<ToolPrivacy, string> = {
	"no-account": "No sign-up needed",
	"account-required": "Account required",
	local: "Runs locally",
};

export const NEWS_TOPIC_LABELS: Record<NewsTopic, string> = {
	"safety-scams": "Safety & Scams",
	"everyday-tools": "Everyday Tools",
	"work-skills": "Work & Skills",
	"policy-society": "Policy & Society",
	guide: "Guide",
};

export const NEWS_TOPICS: NewsTopic[] = [
	"safety-scams",
	"everyday-tools",
	"work-skills",
	"policy-society",
	"guide",
];

export const PRICING_LABELS: Record<ToolPricing, string> = {
	free: "Free",
	freemium: "Free tier",
	paid: "Paid",
	"open-source": "Open source",
};
