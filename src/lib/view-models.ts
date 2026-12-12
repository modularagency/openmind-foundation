import type {
	CourseFormat,
	CourseLesson,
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

const asLesson = (item: unknown): CourseLesson | null => {
	if (typeof item !== "object" || item === null) return null;
	const record = item as Record<string, unknown>;
	const title = asString(record.title);
	if (!title) return null;
	const summary = asOptionalString(record.summary);
	const outcome = asOptionalString(record.outcome);
	const guide = asOptionalString(record.guide);
	const exercise = asOptionalString(record.exercise);
	const tip = asOptionalString(record.tip);
	return {
		title,
		...(summary ? { summary } : {}),
		...(outcome ? { outcome } : {}),
		...(guide ? { guide } : {}),
		...(exercise ? { exercise } : {}),
		...(tip ? { tip } : {}),
	};
};

const asModules = (value: unknown): CourseLesson[] | undefined => {
	if (!Array.isArray(value) || value.length === 0) return undefined;
	const modules = value
		.map(asLesson)
		.filter((item): item is CourseLesson => item !== null);
	return modules.length > 0 ? modules : undefined;
};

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
	"online",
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
	"safety-scams",
	"everyday-tools",
	"work-skills",
	"policy-society",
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
		sessionDates: asOptionalString(entry.data.session_dates),
		whoFor: asOptionalString(entry.data.who_for),
		outcomes: asBlocks(entry.data.learning_outcomes),
		modules: asModules(entry.data.modules),
		priceLabel: asOptionalString(entry.data.price_label),
		pricingNote: asOptionalString(entry.data.pricing_note),
		nextStep: asOptionalString(entry.data.next_step),
		bundle: entry.data.bundle === true,
		stripeLink: asOptionalString(entry.data.stripe_payment_link),
		stripeRef: asOptionalString(entry.data.stripe_checkout_reference),
		body: asBlocks(entry.data.body),
	};
}

export function toToolView(entry: EntryLike): ToolView {
	const url = asString(entry.data.url);
	let domain = "";
	try {
		domain = new URL(url).hostname.replace(/^www\./, "");
	} catch {
		domain = "";
	}

	return {
		slug: entry.id,
		name: asString(entry.data.name),
		summary: asString(entry.data.summary),
		category: oneOf(entry.data.category, TOOL_CATEGORIES, "everyday-help"),
		url,
		domain,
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
		topic: oneOf(entry.data.topic, NEWS_TOPICS, "policy-society"),
		readTime: asOptionalString(entry.data.read_time),
		publishedAt: toIsoDate(entry.data.publishedAt),
		body: asBlocks(entry.data.body),
		whatHappened: asOptionalString(entry.data.what_happened),
		whyItMatters: asOptionalString(entry.data.why_it_matters),
		takeaway: asOptionalString(entry.data.practical_takeaway),
		featured: entry.data.featured === true,
	};
}
