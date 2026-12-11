import { defineMiddleware } from "astro:middleware";
import { canonicalRedirectTarget } from "./lib/canonical";

/**
 * One canonical host, one scheme.
 *
 * Production requests over plain HTTP are 301'd to HTTPS on the apex, and
 * www is 301'd to the apex. Path and query string are preserved. Local
 * previews pass straight through: wrangler dev rewrites the URL host to the
 * custom domain and does not send cf-ray, which is the production signal.
 */
export const onRequest = defineMiddleware((context, next) => {
	const target = canonicalRedirectTarget({
		url: context.url,
		hostHeader: context.request.headers.get("host"),
		forwardedProto: context.request.headers.get("x-forwarded-proto"),
		proxied: context.request.headers.has("cf-ray"),
	});

	if (target) {
		// A plain Response keeps the https scheme; context.redirect() can
		// resolve against the incoming http URL.
		return new Response(null, {
			status: 301,
			headers: { Location: target.toString() },
		});
	}

	return next();
});
