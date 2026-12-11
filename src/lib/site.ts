export const PRODUCTION_ORIGIN = "https://openmind.foundation";

/**
 * Canonical origin for a render. Production always uses the custom domain, even
 * when the request arrives on a workers.dev or www hostname; local dev keeps the
 * request origin so links point at the dev server.
 */
export function publicOrigin(requestOrigin: string, isDev: boolean): string {
	return isDev ? requestOrigin : PRODUCTION_ORIGIN;
}

/** Build an absolute URL for a pathname on the given origin. */
export function absoluteUrl(pathname: string, origin: string): string {
	return new URL(pathname, origin).toString();
}
