import { getSiteSettingsWithCacheHint } from "emdash";
import { resolveStarterSiteIdentity } from "../utils/site-identity";

/**
 * Site title, tagline and logo. A D1 failure here must not take down every
 * page, so it falls back to the built-in identity.
 */
export async function loadSiteIdentity() {
	try {
		const { data } = await getSiteSettingsWithCacheHint();
		return resolveStarterSiteIdentity(data);
	} catch (error) {
		console.warn("[openmind] site settings failed; using defaults", error);
		return resolveStarterSiteIdentity();
	}
}
