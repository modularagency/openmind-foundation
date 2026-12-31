import type { APIRoute } from "astro";

/**
 * Public crawl rules. Student, account, checkout and organiser pages stay out
 * of the index; everything meant for readers stays open.
 */
export const GET: APIRoute = () => {
	const body = [
		"User-agent: *",
		"Allow: /",
		"",
		"# Student learning, account and transactional pages",
		"Disallow: /learn",
		"Disallow: /courses/*/learn",
		"Disallow: /checkout/",
		"Disallow: /booking/",
		"Disallow: /workshops/*/attendance",
		"Disallow: /workshops/confirmed/",
		"Disallow: /reporting",
		"",
		"# Admin and API routes",
		"Disallow: /_emdash/",
		"Disallow: /admin",
		"Disallow: /api/",
		"",
		"Sitemap: https://openmind.foundation/sitemap.xml",
		"Sitemap: https://openmind.foundation/sitemap-index.xml",
		"",
	].join("\n");

	return new Response(body, {
		headers: {
			"Content-Type": "text/plain; charset=utf-8",
			"Cache-Control": "public, max-age=3600",
		},
	});
};
