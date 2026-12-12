import seed from "../../seed/seed.json";
import { toCourseView, toNewsView, toToolView } from "../lib/view-models";
import type { CourseView, NewsView, ToolView } from "../lib/types";

/**
 * Starter content used before the site has been set up (and when a query
 * fails). It is derived from the same seed the CMS applies, so the two cannot
 * drift apart. Published CMS entries always take precedence.
 */

interface SeedEntry {
	id: string;
	slug?: string;
	data: Record<string, any>;
}

const content =
	(seed as { content?: Record<string, SeedEntry[]> }).content ?? {};

const entryId = (entry: SeedEntry) => entry.slug ?? entry.id;

/** The seed carries no publication dates; these give the fallback a stable order. */
const STARTER_NEWS_DATES: Record<string, string> = {
	"six-scam-messages-this-month": "2026-12-10T09:00:00.000Z",
	"what-ai-labels-mean": "2026-12-06T09:00:00.000Z",
	"the-kitchen-table-start": "2026-12-04T09:00:00.000Z",
	"phone-settings-worth-changing": "2026-12-02T09:00:00.000Z",
	"why-ai-makes-things-up": "2026-11-28T09:00:00.000Z",
	"running-a-beginners-session": "2026-11-26T09:00:00.000Z",
	"ai-at-work-boundaries": "2026-11-20T09:00:00.000Z",
	"work-notes-out-of-the-chat": "2026-11-18T09:00:00.000Z",
	"policy-plain-english": "2026-11-14T09:00:00.000Z",
};

export const STARTER_COURSES: CourseView[] = (content.courses ?? []).map(
	(entry) => toCourseView({ id: entryId(entry), data: entry.data }),
);

export const STARTER_TOOLS: ToolView[] = (content.ai_tools ?? []).map(
	(entry) => toToolView({ id: entry.id, data: entry.data }),
);

export const STARTER_NEWS: NewsView[] = (content.news_posts ?? [])
	.map((entry) => {
		const slug = entryId(entry);
		return toNewsView({
			id: slug,
			data: {
				...entry.data,
				publishedAt: STARTER_NEWS_DATES[slug],
			},
		});
	})
	.sort(
		(a, b) =>
			Number(Boolean(b.featured)) - Number(Boolean(a.featured)) ||
			(b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""),
	);
