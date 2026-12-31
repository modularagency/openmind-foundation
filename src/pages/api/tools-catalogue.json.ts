import type { APIRoute } from "astro";
import { loadTools } from "../../lib/content";

export const prerender = false;

/** Compact client-side catalogue, fetched after the initial /tools cards paint. */
export const GET: APIRoute = async () => {
	const tools = await loadTools();
	return new Response(JSON.stringify({ tools }), {
		headers: {
			"Content-Type": "application/json; charset=utf-8",
			"Cache-Control": "public, max-age=600",
		},
	});
};
