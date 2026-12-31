import { defineMiddleware } from "astro:middleware";
import { canonicalRedirectTarget } from "./lib/canonical";
import {
	HTML_CACHE_CONTROL,
	cacheKeyUrl,
	isCacheableRequest,
	isPrivatePath,
} from "./lib/edge-cache";
import { mergeEnv } from "./lib/payments";
import { applySecurityHeaders } from "./lib/security";
import {
	STUDENT_COOKIE,
	studentSecretFromEnv,
	verifyStudentSession,
} from "./lib/student-pin";
import { workerBindings } from "./lib/worker-env";

declare const __OM_BUILD_ID__: string;
const BUILD_ID =
	typeof __OM_BUILD_ID__ !== "undefined" ? __OM_BUILD_ID__ : "dev";

const envRecord = () =>
	(mergeEnv(workerBindings) ?? {}) as unknown as Record<string, unknown>;

/**
 * One canonical host and scheme, security headers, the student PIN gate for
 * /learn, and a build-keyed edge cache for clean public HTML GETs.
 */
export const onRequest = defineMiddleware(async (context, next) => {
	const { request, url, cookies } = context;
	const pathname = url.pathname;
	const proxied = request.headers.has("cf-ray");
	const https = url.protocol === "https:" || proxied;

	const target = canonicalRedirectTarget({
		url,
		hostHeader: request.headers.get("host"),
		forwardedProto: request.headers.get("x-forwarded-proto"),
		proxied,
	});
	if (target) {
		const response = new Response(null, {
			status: 301,
			headers: { Location: target.toString() },
		});
		applySecurityHeaders(response.headers, { pathname, https });
		return response;
	}

	// /learn is the Learning Hub summary behind the shared student PIN.
	if (pathname === "/learn" || pathname.startsWith("/learn/")) {
		const authenticated = await verifyStudentSession(
			cookies.get(STUDENT_COOKIE)?.value,
			studentSecretFromEnv(envRecord()),
		);
		if (!authenticated) {
			const response = new Response(null, {
				status: 302,
				headers: { Location: "/?login=required" },
			});
			response.headers.set("Cache-Control", "private, no-store");
			response.headers.set("CDN-Cache-Control", "no-store");
			applySecurityHeaders(response.headers, { pathname, https });
			return response;
		}
	}

	const cacheable = isCacheableRequest({
		method: request.method,
		pathname,
		search: url.search,
		cookie: request.headers.get("cookie"),
		authorization: request.headers.get("authorization"),
	});
	const edgeCache =
		typeof caches !== "undefined"
			? ((caches as unknown as { default?: Cache }).default ?? null)
			: null;
	const cacheKey =
		cacheable && edgeCache
			? new Request(cacheKeyUrl(url.origin, pathname, BUILD_ID), {
					method: "GET",
				})
			: null;

	if (cacheKey && edgeCache) {
		try {
			const cached = await edgeCache.match(cacheKey);
			if (cached) {
				const hit = new Response(cached.body, cached);
				hit.headers.set("x-edge-cache", "hit");
				hit.headers.set("Cache-Control", HTML_CACHE_CONTROL);
				applySecurityHeaders(hit.headers, { pathname, https });
				return hit;
			}
		} catch {
			/* Cache API unavailable: fall through to the renderer. */
		}
	}

	const response = await next();
	const headers = new Headers(response.headers);
	applySecurityHeaders(headers, { pathname, https });

	const contentType = headers.get("content-type") ?? "";
	const isHtml = contentType.includes("text/html");
	const existingCacheControl = headers.get("cache-control") ?? "";
	const noStore = /no-store|private/i.test(existingCacheControl);

	const publicReadApi =
		pathname === "/api/tools-catalogue.json" ||
		pathname === "/api/forum/thread";
	if (isPrivatePath(pathname) && !publicReadApi) {
		headers.set("Cache-Control", "private, no-store");
		headers.set("CDN-Cache-Control", "no-store");
	} else if (
		cacheKey &&
		response.status === 200 &&
		isHtml &&
		!headers.has("set-cookie") &&
		!noStore
	) {
		headers.set("Cache-Control", HTML_CACHE_CONTROL);
	}

	const finalResponse = new Response(response.body, {
		status: response.status,
		statusText: response.statusText,
		headers,
	});

	if (
		cacheKey &&
		edgeCache &&
		finalResponse.status === 200 &&
		isHtml &&
		!finalResponse.headers.has("set-cookie") &&
		!noStore
	) {
		finalResponse.headers.set("x-edge-cache", "miss");
		try {
			const write = edgeCache.put(cacheKey, finalResponse.clone());
			const cfContext = (
				context.locals as unknown as {
					cfContext?: { waitUntil?: (promise: Promise<unknown>) => void };
				}
			).cfContext;
			if (typeof cfContext?.waitUntil === "function") cfContext.waitUntil(write);
			else await write;
		} catch {
			/* A cache write failure must never fail the page. */
		}
	}

	return finalResponse;
});
