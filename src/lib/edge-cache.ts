/** Public HTML edge-cache policy and route classification. */

export const HTML_CACHE_CONTROL =
	"public, max-age=0, s-maxage=300, stale-while-revalidate=60";

const PRIVATE_PREFIXES = [
	"/api",
	"/_emdash",
	"/admin",
	"/learn",
	"/checkout",
	"/booking",
	"/reporting",
	"/workshops/confirmed",
];

export function isPrivatePath(pathname: string): boolean {
	const path = pathname.replace(/\/+$/, "") || "/";
	if (PRIVATE_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`))) {
		return true;
	}
	if (/^\/courses\/[^/]+\/learn$/.test(path)) return true;
	if (/^\/workshops\/[^/]+\/attendance$/.test(path)) return true;
	return false;
}

/** Only clean, cookieless, anonymous GET/HEAD requests for public pages. */
export function isCacheableRequest(input: {
	method: string;
	pathname: string;
	search: string;
	cookie: string | null;
	authorization: string | null;
}): boolean {
	if (input.method !== "GET" && input.method !== "HEAD") return false;
	if (input.search) return false;
	if (isPrivatePath(input.pathname)) return false;
	if (input.cookie || input.authorization) return false;
	return true;
}

export function cacheKeyUrl(origin: string, pathname: string, buildId: string): string {
	const url = new URL(pathname || "/", origin);
	url.searchParams.set("__om_build", buildId);
	return url.toString();
}
