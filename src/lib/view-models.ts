import type {
	CourseFormat,
	CourseLesson,
	CourseLevel,
	CourseView,
	NewsImage,
	NewsTopic,
	NewsView,
	Pathway,
	ToolCategory,
	ToolPricing,
	ToolPrivacy,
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

const LOCAL_MEDIA_FILE_PREFIX = "/_emdash/api/media/file/";

const localMediaFileUrl = (key: string): string =>
	key
		? `${LOCAL_MEDIA_FILE_PREFIX}${key
				.split("/")
				.map((segment) => encodeURIComponent(segment))
				.join("/")}`
		: "";

/**
 * A CMS featured_image may arrive as a managed media object ({ src, alt }),
 * a seed $media reference, or a plain URL string. Normalise all three.
 */
const asNewsImage = (value: unknown): NewsImage | undefined => {
	if (typeof value === "string") {
		return value.length > 0 ? { src: value, alt: "" } : undefined;
	}
	if (typeof value !== "object" || value === null) return undefined;
	const record = value as Record<string, any>;
	const media =
		typeof record.$media === "object" && record.$media !== null
			? (record.$media as Record<string, any>)
			: null;
	const meta =
		typeof record.meta === "object" && record.meta !== null
			? (record.meta as Record<string, any>)
			: null;
	const provider = asString(record.provider);
	const storageKey = asString(meta?.storageKey) || asString(record.storageKey);
	const id = asString(record.id);
	const src =
		asString(record.src) ||
		asString(media?.url) ||
		asString(record.url) ||
		(storageKey && (!provider || provider === "local")
			? localMediaFileUrl(storageKey)
			: "") ||
		(provider === "local" && id ? localMediaFileUrl(id) : "");
	if (!src) return undefined;
	return {
		src,
		alt: asString(record.alt) || asString(media?.alt),
		...(asOptionalString(record.caption)
			? { caption: asOptionalString(record.caption) }
			: {}),
		width: typeof record.width === "number" ? record.width : undefined,
		height: typeof record.height === "number" ? record.height : undefined,
	};
};

const asKeywords = (value: unknown): string[] => {
	if (Array.isArray(value)) {
		return value
			.filter((item): item is string => typeof item === "string")
			.map((item) => item.trim())
			.filter(Boolean);
	}
	if (typeof value === "string") {
		return value
			.split(",")
			.map((item) => item.trim())
			.filter(Boolean);
	}
	return [];
};

const asLesson = (item: unknown): CourseLesson | null => {
	if (typeof item !== "object" || item === null) return null;
	const record = item as Record<string, unknown>;
	const title = asString(record.title);
	if (!title) return null;
	const duration = asOptionalString(record.duration);
	const summary = asOptionalString(record.summary);
	const outcome = asOptionalString(record.outcome);
	const guide = asOptionalString(record.guide);
	const exercise = asOptionalString(record.exercise);
	const tip = asOptionalString(record.tip);
	return {
		title,
		...(duration ? { duration } : {}),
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

/** Categories used by older CMS entries, folded into the current nine. */
const LEGACY_TOOL_CATEGORIES: Record<string, ToolCategory> = {
	"everyday-help": "writing-admin",
	writing: "writing-admin",
	"research-study": "research-factcheck",
	"work-productivity": "meetings-notes",
	"safety-privacy": "safety-scams",
};

const TOOL_PRIVACY: readonly ToolPrivacy[] = [
	"no-account",
	"account-required",
	"local",
];

const asTags = (value: unknown): string[] => {
	if (Array.isArray(value)) {
		return value
			.filter((item): item is string => typeof item === "string")
			.map((item) => item.trim().toLowerCase())
			.filter(Boolean);
	}
	if (typeof value === "string") {
		return value
			.split(",")
			.map((item) => item.trim().toLowerCase())
			.filter(Boolean);
	}
	return [];
};

const PRICING: readonly ToolPricing[] = [
	"free",
	"freemium",
	"paid",
	"open-source",
];
const NEWS_TOPICS: readonly NewsTopic[] = [
	"safety-scams",
	"everyday-tools",
	"work-skills",
	"policy-society",
	"guide",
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

	const rawCategory =
		typeof entry.data.category === "string" ? entry.data.category : "";

	return {
		slug: entry.id,
		name: asString(entry.data.name),
		summary: asString(entry.data.summary),
		category:
			LEGACY_TOOL_CATEGORIES[rawCategory] ??
			oneOf(rawCategory, TOOL_CATEGORIES, "writing-admin"),
		url,
		domain,
		pricing: oneOf(entry.data.pricing, PRICING, "free"),
		costNote: asOptionalString(entry.data.cost_note),
		safetyNote: asOptionalString(entry.data.safety_note),
		tags: asTags(entry.data.tags),
		...(TOOL_PRIVACY.includes(entry.data.privacy as ToolPrivacy)
			? { privacy: entry.data.privacy as ToolPrivacy }
			: {}),
		...(asOptionalString(entry.data.best_for)
			? { bestFor: asOptionalString(entry.data.best_for) }
			: {}),
		featured: entry.data.featured === true,
	};
}

export function toNewsView(entry: EntryLike): NewsView {
	const image = asNewsImage(entry.data.featured_image);
	const keywords = asKeywords(entry.data.keywords);
	return {
		slug: entry.id,
		title: asString(entry.data.title),
		standfirst: asString(entry.data.standfirst),
		topic: oneOf(entry.data.topic, NEWS_TOPICS, "policy-society"),
		...(image ? { image } : {}),
		...(keywords.length > 0 ? { keywords } : {}),
		readTime: asOptionalString(entry.data.read_time),
		publishedAt: toIsoDate(entry.data.publishedAt),
		body: asBlocks(entry.data.body),
		whyItMatters: asOptionalString(entry.data.why_it_matters),
		takeaway: asOptionalString(entry.data.practical_takeaway),
		featured: entry.data.featured === true,
	};
}
