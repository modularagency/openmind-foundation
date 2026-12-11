export const APEX_HOST = "openmind.foundation";
export const WWW_HOST = `www.${APEX_HOST}`;

/** Host header as a bare hostname, including IPv6 literals and ports. */
export function normalizeHost(rawHost: string): string {
	const host = rawHost.trim().toLowerCase();
	if (host.startsWith("[")) {
		const end = host.indexOf("]");
		return end === -1 ? host : host.slice(0, end + 1);
	}
	return host.split(":")[0] ?? host;
}

export interface CanonicalRequest {
	url: URL;
	hostHeader: string | null;
	forwardedProto: string | null;
	/** True only for a real Cloudflare edge request (cf-ray present). */
	proxied: boolean;
}

/**
 * The one canonical URL for a production request, or null when the request
 * already is canonical or is not served from the production host.
 *
 * Both https://openmind.foundation over plain HTTP and any www request are
 * 301'd to https://openmind.foundation, preserving path and query string.
 */
export function canonicalRedirectTarget({
	url,
	hostHeader,
	forwardedProto,
	proxied,
}: CanonicalRequest): URL | null {
	const host = normalizeHost(hostHeader ?? url.hostname);

	if (host !== APEX_HOST && host !== WWW_HOST) return null;
	if (!proxied) return null;

	const isHttp = forwardedProto === "http" || url.protocol === "http:";
	if (!isHttp && host !== WWW_HOST) return null;

	return new URL(`${url.pathname}${url.search}`, `https://${APEX_HOST}`);
}
