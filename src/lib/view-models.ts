import type {
	CourseFormat,
	CourseLevel,
	CourseView,
	NewsTopic,
	NewsView,
	Pathway,
	ToolCategory,
	ToolPricing,
	ToolView,
} from "./types";

type EntryLike = { id: string; data: Record<string, any> };

const asString = (value: unknown): string =>
	typeof value === "string" ? value : "";

const asOptionalString = (value: unknown): string | undefined =>
	typeof value === "string" && value.length > 0 ? value : undefined;

const asNumber = (value: unknown): number =>
	typeof value === "number" && Number.isFinite(value) ? value : 0;

const asBlocks = (value: unknown): unknown[] | undefined =>
	Array.isArray(value) && value.length > 0 ? value : undefined;

const oneOf = <T extends string>(
	value: unknown,
	allowed: readonly T[],
	fallback: T,
): T => (allowed.includes(value as T) ? (value as T) : fallback);

const COURSE_LEVELS: readonly CourseLevel[] = [
	"beginner",
	"confident",
	"teaching",
];
const PATHWAYS: readonly Pathway[] = ["everyday", "work", "community"];
const COURSE_FORMATS: readonly CourseFormat[] = [
	"self-paced",
	"live-online",
	"in-person",
];
const TOOL_CATEGORIES: readonly ToolCategory[] = [
	"everyday-help",
	"writing",
	"images-design",
	"research-study",
	"work-productivity",
	"safety-privacy",
];
const PRICING: readonly ToolPricing[] = ["free", "freemium", "paid"];
const NEWS_TOPICS: readonly NewsTopic[] = [
	"policy",
	"safety",
	"tools",
	"research",
];

function toIsoDate(value: unknown): string | undefined {
	if (value instanceof Date && !Number.isNaN(value.getTime())) {
		return value.toISOString();
	}
	return asOptionalString(value);
}

export function toCourseView(entry: EntryLike): CourseView {
	return {
		slug: entry.id,
		title: asString(entry.data.title),
		summary: asString(entry.data.summary),
		level: oneOf(entry.data.level, COURSE_LEVELS, "beginner"),
		pathway: oneOf(entry.data.pathway, PATHWAYS, "everyday"),
		duration: asString(entry.data.duration),
		format: oneOf(entry.data.format, COURSE_FORMATS, "self-paced"),
		lessonCount: asNumber(entry.data.lesson_count),
		body: asBlocks(entry.data.body),
	};
}

export function toToolView(entry: EntryLike): ToolView {
	return {
		slug: entry.id,
		name: asString(entry.data.name),
		summary: asString(entry.data.summary),
		category: oneOf(entry.data.category, TOOL_CATEGORIES, "everyday-help"),
		url: asString(entry.data.url),
		pricing: oneOf(entry.data.pricing, PRICING, "free"),
		costNote: asOptionalString(entry.data.cost_note),
		safetyNote: asOptionalString(entry.data.safety_note),
	};
}

export function toNewsView(entry: EntryLike): NewsView {
	return {
		slug: entry.id,
		title: asString(entry.data.title),
		standfirst: asString(entry.data.standfirst),
		topic: oneOf(entry.data.topic, NEWS_TOPICS, "policy"),
		readTime: asOptionalString(entry.data.read_time),
		publishedAt: toIsoDate(entry.data.publishedAt),
		body: asBlocks(entry.data.body),
		whatItMeans: asOptionalString(entry.data.what_it_means),
	};
}
