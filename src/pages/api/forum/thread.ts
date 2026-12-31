import type { APIRoute } from "astro";
import { getForumThread } from "../../../data/forum";

export const prerender = false;

/** Lazy detail endpoint for the forum list modal. */
export const GET: APIRoute = ({ url }) => {
	const slug = url.searchParams.get("slug") ?? "";
	const thread = slug ? getForumThread(slug) : undefined;
	if (!thread) {
		return new Response(JSON.stringify({ error: "not_found" }), {
			status: 404,
			headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
		});
	}
	return new Response(JSON.stringify({ thread }), {
		headers: {
			"Content-Type": "application/json",
			"Cache-Control": "public, max-age=600",
		},
	});
};
