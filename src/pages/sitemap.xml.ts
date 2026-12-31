import type { APIRoute } from "astro";
import { forumCategories, forumThreads } from "../data/forum";
import { PRODUCTION_ORIGIN } from "../lib/site";
import { loadCourses, loadNews } from "../lib/content";
import { learningDb } from "../lib/learning/schema";
import { listPublishedWorkshops } from "../lib/workshops/store";

/**
 * Public sitemap. Every reader-facing route is listed once; student, account,
 * checkout, organiser and admin routes are deliberately absent.
 */
const STATIC_PATHS = [
	"/",
	"/about",
	"/accessibility",
	"/ask-andromeda",
	"/book",
	"/cheat-sheets",
	"/community-and-impact",
	"/contact",
	"/courses",
	"/courses/foundation-artificial-intelligence",
	"/examples",
	"/for-educators",
	"/forum",
	"/glossary",
	"/guides/website-and-ai-threats",
	"/knowledge-base",
	"/news",
	"/pathways",
	"/privacy",
	"/prompts",
	"/repos",
	"/scam-checker",
	"/scam-checker/about-this-tool",
	"/scam-checker/changelog",
	"/scam-checker/check-a-company",
	"/scam-checker/glossary",
	"/scam-checker/help-someone-else",
	"/scam-checker/protect-yourself",
	"/scam-checker/report-and-recover",
	"/scam-checker/scam-library",
	"/scam-checker/trusted-sources",
	"/tools",
	"/workshops",
	"/workshops/inverness",
	"/workshops/edinburgh",
	"/workshops/manchester",
	"/workshops/london",
];

const escapeXml = (value: string) =>
	value
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;")
		.replace(/'/g, "&apos;");

export const GET: APIRoute = async () => {
	const [courses, news] = await Promise.all([loadCourses(), loadNews()]);

	/* Workshop pages only exist once a session is published. */
	const db = learningDb();
	let workshops: Array<{ slug: string }> = [];
	if (db) {
		try {
			workshops = await listPublishedWorkshops(db);
		} catch {
			workshops = [];
		}
	}

	const paths = [
		...STATIC_PATHS,
		...courses.map((course) => `/courses/${course.slug}`),
		...news.map((post) => `/news/${post.slug}`),
		...forumCategories.map((category) => `/forum/${category.slug}`),
		...forumThreads.map((thread) => `/forum/thread/${thread.slug}`),
		...workshops.map((workshop) => `/workshops/${workshop.slug}`),
	];

	const urls = paths.map(
		(path) =>
			`  <url>\n    <loc>${escapeXml(`${PRODUCTION_ORIGIN}${path}`)}</loc>\n  </url>`,
	);

	const xml = [
		'<?xml version="1.0" encoding="UTF-8"?>',
		'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
		...urls,
		"</urlset>",
		"",
	].join("\n");

	return new Response(xml, {
		headers: {
			"Content-Type": "application/xml; charset=utf-8",
			"Cache-Control": "public, max-age=3600",
		},
	});
};
