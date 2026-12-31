import type { APIRoute } from "astro";
import { loadNewsFeed } from "../../lib/content";
import { PRODUCTION_ORIGIN } from "../../lib/site";
import { NEWS_TOPIC_LABELS } from "../../lib/types";

const escapeXml = (value: string) =>
	value
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;")
		.replace(/'/g, "&apos;");

export const GET: APIRoute = async () => {
	const posts = await loadNewsFeed();
	const now = new Date();
	const lastBuild = posts[0]?.publishedAt
		? new Date(posts[0].publishedAt)
		: now;

	const items = posts.map((post) => {
		const link = `${PRODUCTION_ORIGIN}/news/${post.slug}`;
		const pubDate = post.publishedAt
			? new Date(post.publishedAt).toUTCString()
			: now.toUTCString();
		return [
			"    <item>",
			`      <title>${escapeXml(post.title)}</title>`,
			`      <link>${escapeXml(link)}</link>`,
			`      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
			`      <pubDate>${escapeXml(pubDate)}</pubDate>`,
			`      <category>${escapeXml(NEWS_TOPIC_LABELS[post.topic])}</category>`,
			`      <description>${escapeXml(post.standfirst)}</description>`,
			"    </item>",
		].join("\n");
	});

	const xml = [
		'<?xml version="1.0" encoding="UTF-8"?>',
		'<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
		"  <channel>",
		"    <title>OpenMind™ News</title>",
		`    <link>${PRODUCTION_ORIGIN}/news</link>`,
		"    <description>Clear, plain-English reporting on AI, online scams and what they mean for everyday life in the UK.</description>",
		"    <language>en-GB</language>",
		`    <lastBuildDate>${escapeXml(lastBuild.toUTCString())}</lastBuildDate>`,
		`    <atom:link href="${PRODUCTION_ORIGIN}/news/rss.xml" rel="self" type="application/rss+xml" />`,
		...items,
		"  </channel>",
		"</rss>",
		"",
	].join("\n");

	return new Response(xml, {
		headers: {
			"Content-Type": "application/rss+xml; charset=utf-8",
			"Cache-Control": "public, max-age=1800",
		},
	});
};
