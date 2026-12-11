import { defineMiddleware } from "astro:middleware";

const APEX = "openmind.foundation";

/**
 * One canonical host. Passkeys, cookies and canonical tags all assume the
 * apex, so www is redirected before anything else runs.
 */
export const onRequest = defineMiddleware((context, next) => {
	const host = context.url.hostname.toLowerCase();

	if (host === `www.${APEX}`) {
		const target = new URL(
			`${context.url.pathname}${context.url.search}`,
			`https://${APEX}`,
		);
		return context.redirect(target.toString(), 301);
	}

	return next();
});
