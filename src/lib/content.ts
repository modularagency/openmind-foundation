import { getEmDashCollection, getEmDashEntry } from "emdash";
import {
	STARTER_COURSES,
	STARTER_NEWS,
	STARTER_TOOLS,
} from "../data/starter-content";
import { chooseDetailFallback, loadWithFallback } from "./content-fallback";
import { toCourseView, toNewsView, toToolView } from "./view-models";
import type { CourseView, NewsView, ToolView } from "./types";

/**
 * Reads published content from EmDash and falls back to the typed starter
 * content when the site has not been set up yet (empty database) or the query
 * fails. Once a collection has published entries, starter content steps aside
 * so editors can unpublish and delete freely.
 */

export interface DetailResult<T> {
	view: T;
	/** The real EmDash entry, when the content came from the CMS. */
	entry: Record<string, any> | null;
	cacheHint?: unknown;
}

export async function loadCourses(limit?: number): Promise<CourseView[]> {
	return loadWithFallback(
		async () => {
			const { entries, error } = await getEmDashCollection("courses", {
				...(limit ? { limit } : {}),
				orderBy: { featured: "desc", published_at: "desc" },
			});
			if (error) throw error;
			return entries.map(toCourseView);
		},
		STARTER_COURSES,
		"courses",
	);
}

export async function loadTools(): Promise<ToolView[]> {
	return loadWithFallback(
		async () => {
			const { entries, error } = await getEmDashCollection("ai_tools", {
				orderBy: { featured: "desc", updated_at: "desc" },
			});
			if (error) throw error;
			// Andromeda is OpenMind's own helper, not a third-party directory
			// listing; keep it out even if an older CMS seed still contains it.
			return entries
				.map(toToolView)
				.filter((tool) => tool.slug !== "andromeda");
		},
		STARTER_TOOLS.filter((tool) => tool.slug !== "andromeda"),
		"tools",
	);
}

export async function loadNews(limit?: number): Promise<NewsView[]> {
	return loadWithFallback(
		async () => {
			const { entries, error } = await getEmDashCollection("news_posts", {
				...(limit ? { limit } : {}),
				orderBy: { featured: "desc", published_at: "desc" },
			});
			if (error) throw error;
			return entries.map(toNewsView);
		},
		STARTER_NEWS,
		"news",
	);
}

/**
 * The single news feed rule shared by every surface (homepage rail, /news
 * index): every published EmDash news post (or its starter fallback),
 * newest first. Because both surfaces call this, a newly published story
 * appears on the homepage and on /news automatically — no page needs its
 * own hard-coded entries.
 */
export async function loadNewsFeed(limit?: number): Promise<NewsView[]> {
	const published = await loadNews();
	const sorted = published.slice().sort(
		(a, b) =>
			(b.publishedAt ?? "").localeCompare(a.publishedAt ?? "") ||
			Number(Boolean(b.featured)) - Number(Boolean(a.featured)) ||
			a.slug.localeCompare(b.slug),
	);
	return limit ? sorted.slice(0, limit) : sorted;
}

export async function loadCourse(
	slug: string,
): Promise<DetailResult<CourseView> | null> {
	try {
		const { entry, error, cacheHint } = await getEmDashEntry("courses", slug);
		if (error) throw error;
		if (entry) {
			return {
				view: toCourseView(entry),
				entry: entry as unknown as Record<string, any>,
				cacheHint,
			};
		}

		const { entries, error: countError } = await getEmDashCollection(
			"courses",
			{ limit: 1 },
		);
		if (countError) throw countError;

		const starter = chooseDetailFallback(
			STARTER_COURSES,
			slug,
			entries.length,
		);
		return starter ? { view: starter, entry: null } : null;
	} catch (error) {
		console.warn(
			`[openmind] course "${slug}" query failed; using starter content`,
			error,
		);
		const starter =
			STARTER_COURSES.find((course) => course.slug === slug) ?? null;
		return starter ? { view: starter, entry: null } : null;
	}
}

export async function loadNewsPost(
	slug: string,
): Promise<DetailResult<NewsView> | null> {
	try {
		const { entry, error, cacheHint } = await getEmDashEntry(
			"news_posts",
			slug,
		);
		if (error) throw error;
		if (entry) {
			return {
				view: toNewsView(entry),
				entry: entry as unknown as Record<string, any>,
				cacheHint,
			};
		}

		const { entries, error: countError } = await getEmDashCollection(
			"news_posts",
			{ limit: 1 },
		);
		if (countError) throw countError;

		const starter = chooseDetailFallback(STARTER_NEWS, slug, entries.length);
		return starter ? { view: starter, entry: null } : null;
	} catch (error) {
		console.warn(
			`[openmind] news "${slug}" query failed; using starter content`,
			error,
		);
		const starter = STARTER_NEWS.find((post) => post.slug === slug) ?? null;
		return starter ? { view: starter, entry: null } : null;
	}
}
