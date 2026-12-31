import type { APIRoute } from "astro";
import { PRODUCTION_ORIGIN } from "../lib/site";

/**
 * Standard sitemap index so crawlers asking for sitemap-index.xml receive a
 * valid XML document instead of a raw 404 fragment.
 */
export const GET: APIRoute = () => {
	const today = new Date().toISOString().slice(0, 10);
	const xml = [
		'<?xml version="1.0" encoding="UTF-8"?>',
		'<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
		"  <sitemap>",
		`    <loc>${PRODUCTION_ORIGIN}/sitemap.xml</loc>`,
		`    <lastmod>${today}</lastmod>`,
		"  </sitemap>",
		"</sitemapindex>",
		"",
	].join("\n");

	return new Response(xml, {
		headers: {
			"Content-Type": "application/xml; charset=utf-8",
			"Cache-Control": "public, max-age=3600",
		},
	});
};
