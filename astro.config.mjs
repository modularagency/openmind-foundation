import cloudflare from "@astrojs/cloudflare";
import react from "@astrojs/react";
import { d1, r2 } from "@emdash-cms/cloudflare";
import { defineConfig } from "astro/config";
import emdash from "emdash/astro";

const SITE_URL = "https://openmind.foundation";
// EmDash needs its own siteUrl for robots, sitemap and auth links. Omit it in
// `astro dev` so local URLs stay local; every built deploy uses production.
const emdashSiteUrl = process.env.NODE_ENV === "development" ? undefined : SITE_URL;

export default defineConfig({
	site: SITE_URL,
	output: "server",
	adapter: cloudflare(),
	build: {
		// Public stylesheets are small enough to inline, removing every
		// render-blocking CSS round trip on the server-rendered pages.
		inlineStylesheets: "always",
	},
	image: {
		layout: "constrained",
		responsiveStyles: true,
	},
	integrations: [
		react(),
		emdash({
			siteUrl: emdashSiteUrl,
			database: d1({ binding: "DB", session: "auto", coalesce: true }),
			storage: r2({ binding: "MEDIA" }),
		}),
	],
	devToolbar: { enabled: false },
});
