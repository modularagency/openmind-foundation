export type Pathway = "everyday" | "work" | "community";
export type CourseLevel = "beginner" | "confident" | "teaching";
export type ToolCategory =
	| "everyday-help"
	| "writing"
	| "images-design"
	| "research-study"
	| "work-productivity"
	| "safety-privacy";
export type NewsTopic = "policy" | "safety" | "tools" | "research";
export type CourseFormat = "self-paced" | "live-online" | "in-person";
export type ToolPricing = "free" | "freemium" | "paid";

export interface CourseView {
	slug: string;
	title: string;
	summary: string;
	level: CourseLevel;
	pathway: Pathway;
	duration: string;
	format: CourseFormat;
	lessonCount: number;
	body?: unknown[];
}

export interface ToolView {
	slug: string;
	name: string;
	summary: string;
	category: ToolCategory;
	url: string;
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
	whatItMeans?: string;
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
	"live-online": "Live online",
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
	policy: "Policy",
	safety: "Safety",
	tools: "Tools",
	research: "Research",
};

export const PRICING_LABELS: Record<ToolPricing, string> = {
	free: "Free",
	freemium: "Freemium",
	paid: "Paid",
};
