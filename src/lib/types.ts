export type Pathway = "everyday" | "work" | "community";
export type CourseLevel = "beginner" | "confident" | "teaching";
export type ToolCategory =
	| "everyday-help"
	| "writing"
	| "images-design"
	| "research-study"
	| "work-productivity"
	| "safety-privacy";
export type NewsTopic =
	| "safety-scams"
	| "everyday-tools"
	| "work-skills"
	| "policy-society";
export type CourseFormat = "self-paced" | "online" | "in-person";
export type ToolPricing = "free" | "freemium" | "paid";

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
}

export interface NewsView {
	slug: string;
	title: string;
	standfirst: string;
	topic: NewsTopic;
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
	"everyday-help",
	"writing",
	"images-design",
	"research-study",
	"work-productivity",
	"safety-privacy",
];

export const TOOL_CATEGORY_LABELS: Record<ToolCategory, string> = {
	"everyday-help": "Everyday help",
	writing: "Writing",
	"images-design": "Images and design",
	"research-study": "Research and study",
	"work-productivity": "Work and productivity",
	"safety-privacy": "Safety and privacy",
};

export const NEWS_TOPIC_LABELS: Record<NewsTopic, string> = {
	"safety-scams": "Safety & Scams",
	"everyday-tools": "Everyday Tools",
	"work-skills": "Work & Skills",
	"policy-society": "Policy & Society",
};

export const NEWS_TOPICS: NewsTopic[] = [
	"safety-scams",
	"everyday-tools",
	"work-skills",
	"policy-society",
];

export const PRICING_LABELS: Record<ToolPricing, string> = {
	free: "Free",
	freemium: "Freemium",
	paid: "Paid",
};
