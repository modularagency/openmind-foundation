import { getEmDashCollection, getEmDashEntry } from "emdash";
import {
	STARTER_COURSES,
	STARTER_NEWS,
	STARTER_TOOLS,
} from "../data/starter-content";
import { loadWithFallback } from "./content-fallback";
import { toCourseView, toNewsView, toToolView } from "./view-models";
import type { CourseView, NewsView, ToolView } from "./types";

/**
 * Reads published content from EmDash and falls back to the typed starter
 * content when the collection is empty or the query fails (for example before
 * the database has been set up). Pages therefore always render something real.
 */

export async function loadCourses(limit = 24): Promise<CourseView[]> {
	return loadWithFallback(
		async () => {
			const { entries, error } = await getEmDashCollection("courses", {
				limit,
				orderBy: { published_at: "desc" },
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
				orderBy: { updated_at: "desc" },
			});
			if (error) throw error;
			return entries.map(toToolView);
		},
		STARTER_TOOLS,
		"tools",
	);
}

export async function loadNews(limit = 24): Promise<NewsView[]> {
	return loadWithFallback(
		async () => {
			const { entries, error } = await getEmDashCollection("news_posts", {
				limit,
				orderBy: { published_at: "desc" },
			});
			if (error) throw error;
			return entries.map(toNewsView);
		},
		STARTER_NEWS,
		"news",
	);
}

export async function loadCourse(slug: string): Promise<CourseView | null> {
	try {
		const { entry, error } = await getEmDashEntry("courses", slug);
		if (error) throw error;
		if (entry) return toCourseView(entry);
	} catch (error) {
		console.warn(`[openmind] course "${slug}" query failed; using starter content`, error);
	}

	return STARTER_COURSES.find((course) => course.slug === slug) ?? null;
}

export async function loadNewsPost(slug: string): Promise<NewsView | null> {
	try {
		const { entry, error } = await getEmDashEntry("news_posts", slug);
		if (error) throw error;
		if (entry) return toNewsView(entry);
	} catch (error) {
		console.warn(
			`[openmind] news "${slug}" query failed; using starter content`,
			error,
		);
	}

	return STARTER_NEWS.find((post) => post.slug === slug) ?? null;
}
