/**
 * SEO audit across every public and private route.
 *
 * Usage: node scripts/seo-audit.mjs [http://localhost:8787]
 *
 * Checks:
 * - every public page has a title, a meta description under 160 characters,
 *   a self-referencing canonical, and matching OG and Twitter tags
 * - public titles are unique, public descriptions are unique
 * - every private/student page emits noindex, nofollow
 * - robots.txt disallows the student and transactional routes
 * - sitemap.xml never lists a private route
 */
import fs from "node:fs";

const base = (process.argv[2] ?? "http://localhost:8787").replace(/\/$/, "");
const officialOrigin = "https://openmind.foundation";

const seed = JSON.parse(fs.readFileSync("seed/seed.json", "utf8"));
const forumSource = fs.readFileSync("src/data/forum.ts", "utf8");

/* Draft/archived seed entries are not public pages; audit only live ones,
   and separately assert below that drafts never reach the sitemap. */
const isLive = (entry) => entry.status === undefined || entry.status === "published";
const courseSlugs = seed.content.courses.filter(isLive).map((entry) => entry.id);
const newsSlugs = seed.content.news_posts.filter(isLive).map((entry) => entry.id);
const draftNewsSlugs = seed.content.news_posts
	.filter((entry) => !isLive(entry))
	.map((entry) => entry.id);

/* Forum categories are the first block of slugs; threads the second. */
const forumCategorySlugs = [
	"getting-started",
	"local-sessions",
	"scams-safety",
	"everyday-work",
	"educators-hosts",
];
const threadSection = forumSource.split("export const forumThreads")[1] ?? "";
const forumThreadSlugs = Array.from(
	threadSection.matchAll(/slug:\s*"([a-z0-9-]+)"/g),
).map((match) => match[1]);

const publicRoutes = [
	"/",
	"/about",
	"/accessibility",
	"/ask-andromeda",
	"/book",
	"/cheat-sheets",
	"/community-and-impact",
	"/contact",
	"/courses",
	"/courses/foundation-artificial-intelligence",
	"/examples",
	"/for-educators",
	"/forum",
	"/glossary",
	"/inspiration",
	"/knowledge-base",
	"/news",
	"/pathways",
	"/privacy",
	"/prompts",
	"/repos",
	"/scam-checker",
	"/scam-checker/about-this-tool",
	"/scam-checker/changelog",
	"/scam-checker/check-a-company",
	"/scam-checker/glossary",
	"/scam-checker/help-someone-else",
	"/scam-checker/protect-yourself",
	"/scam-checker/report-and-recover",
	"/scam-checker/scam-library",
	"/scam-checker/trusted-sources",
	"/tools",
	"/workshops",
	...courseSlugs.map((slug) => `/courses/${slug}`),
	...newsSlugs.map((slug) => `/news/${slug}`),
	...forumCategorySlugs.map((slug) => `/forum/${slug}`),
	...forumThreadSlugs.map((slug) => `/forum/thread/${slug}`),
];

/* Anything the sitemap lists is public, so audit it too. */
const sitemapSource = await (await fetch(`${base}/sitemap.xml`)).text();
for (const match of sitemapSource.matchAll(/<loc>([^<]+)<\/loc>/g)) {
	const loc = match[1].replace(officialOrigin, "").replace(base, "");
	const path = loc === "" ? "/" : loc;
	if (!publicRoutes.includes(path)) publicRoutes.push(path);
}

const privateRoutes = [
	"/learn",
	"/courses/foundation-artificial-intelligence/learn",
	"/checkout/success",
	"/checkout/cancelled",
	"/booking/success",
	"/reporting",
	"/admin",
	"/workshops/example/attendance",
	"/workshops/confirmed/example",
];

const decode = (value) =>
	value
		.replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
		.replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCharCode(parseInt(code, 16)))
		.replace(/&quot;/g, '"')
		.replace(/&apos;/g, "'")
		.replace(/&amp;/g, "&")
		.replace(/&lt;/g, "<")
		.replace(/&gt;/g, ">");

const fetchPage = async (route) => {
	const response = await fetch(`${base}${route}`, { redirect: "follow" });
	const html = await response.text();
	const tag = (pattern) => html.match(pattern)?.[1]?.trim() ?? "";
	return {
		route,
		status: response.status,
		robotsHeader: response.headers.get("x-robots-tag") ?? "",
		title: decode(tag(/<title>([^<]*)<\/title>/i)),
		description: decode(tag(/<meta\s+name="description"\s+content="([^"]*)"/i)),
		canonical: tag(/<link\s+rel="canonical"\s+href="([^"]*)"/i),
		robots: tag(/<meta\s+name="robots"\s+content="([^"]*)"/i),
		ogTitle: decode(tag(/<meta\s+property="og:title"\s+content="([^"]*)"/i)),
		ogDescription: decode(
			tag(/<meta\s+property="og:description"\s+content="([^"]*)"/i),
		),
		twitterCard: tag(/<meta\s+name="twitter:card"\s+content="([^"]*)"/i),
	};
};

const failures = [];
const note = (message) => failures.push(message);

console.log(`Auditing ${publicRoutes.length} public and ${privateRoutes.length} private routes...`);

const publicPages = [];
for (const route of publicRoutes) {
	const page = await fetchPage(route);
	publicPages.push(page);

	if (page.status !== 200) note(`${route}: status ${page.status}`);
	if (!page.title) note(`${route}: missing title`);
	if (!page.description) note(`${route}: missing description`);
	if (page.description.length >= 160) {
		note(`${route}: description is ${page.description.length} characters`);
	}
	if (page.description.length < 110) {
		note(`${route}: description is only ${page.description.length} characters`);
	}
	if (page.title.length > 70) {
		note(`${route}: title is ${page.title.length} characters`);
	}
	if (page.title.length < 40) {
		note(`${route}: title is only ${page.title.length} characters`);
	}
	if (!/—\s*OpenMind™ Foundation$|\|\s*OpenMind™ Foundation$/.test(page.title)) {
		note(`${route}: title does not end with the brand — "${page.title}"`);
	}
	const canonicalPath = page.canonical.startsWith(base)
		? page.canonical.slice(base.length)
		: page.canonical.replace(officialOrigin, "");
	if (!page.canonical.startsWith(officialOrigin) && !page.canonical.startsWith(base)) {
		note(`${route}: canonical is not absolute (${page.canonical || "missing"})`);
	}
	if (canonicalPath !== (route === "/" ? "/" : route)) {
		note(`${route}: canonical does not match the route (${page.canonical})`);
	}
	if (page.robots.includes("noindex")) note(`${route}: public page is noindex`);
	if (page.ogTitle !== page.title) note(`${route}: og:title out of sync`);
	if (page.ogDescription !== page.description) {
		note(`${route}: og:description out of sync`);
	}
	if (!page.twitterCard) note(`${route}: missing twitter:card`);
}

const titleCounts = new Map();
const descriptionCounts = new Map();
for (const page of publicPages) {
	titleCounts.set(page.title, (titleCounts.get(page.title) ?? 0) + 1);
	descriptionCounts.set(
		page.description,
		(descriptionCounts.get(page.description) ?? 0) + 1,
	);
}
for (const [title, count] of titleCounts) {
	if (count > 1) note(`duplicate public title (${count}): ${title}`);
}
for (const [description, count] of descriptionCounts) {
	if (count > 1) note(`duplicate public description (${count}): ${description}`);
}

for (const route of privateRoutes) {
	const first = await fetch(`${base}${route}`, { redirect: "manual" });
	const headerRobots = first.headers.get("x-robots-tag") ?? "";
	const page = first.status >= 300 && first.status < 400
		? { robots: "", robotsHeader: headerRobots }
		: await fetchPage(route);
	const privateRobots = `${page.robots} ${page.robotsHeader}`;
	if (!/noindex/i.test(privateRobots) || !/nofollow/i.test(privateRobots)) {
		note(`${route}: private page is not noindex, nofollow (${privateRobots.trim() || "no robots"})`);
	}
}

const robots = await (await fetch(`${base}/robots.txt`)).text();
for (const rule of [
	"/learn",
	"/courses/*/learn",
	"/checkout/",
	"/booking/",
	"/reporting",
	"/workshops/*/attendance",
	"/workshops/confirmed/",
	"/admin",
]) {
	if (!robots.includes(`Disallow: ${rule}`)) {
		note(`robots.txt is missing Disallow: ${rule}`);
	}
}
if (!robots.includes(`${officialOrigin}/sitemap.xml`)) {
	note("robots.txt does not point at the sitemap");
}

const sitemap = await (await fetch(`${base}/sitemap.xml`)).text();
for (const privatePath of [
	"/learn<",
	"/learn/",
	"/checkout/",
	"/booking/",
	"/reporting<",
	"/workshops/confirmed/",
	"/attendance<",
	"/admin",
]) {
	if (sitemap.includes(privatePath)) {
		note(`sitemap.xml contains a private route (${privatePath})`);
	}
}
for (const draftSlug of draftNewsSlugs) {
	if (sitemap.includes(`/news/${draftSlug}`)) {
		note(`sitemap.xml lists a draft news post (${draftSlug})`);
	}
}
if (!sitemap.includes(`${officialOrigin}/courses/`)) {
	note("sitemap.xml is missing course pages");
}
if (!sitemap.includes(`${officialOrigin}/news/`)) {
	note("sitemap.xml is missing news pages");
}

const descriptionLengths = publicPages.map((page) => page.description.length);
const titleLengths = publicPages.map((page) => page.title.length);
const shortDescriptions = publicPages
	.filter((page) => page.description.length < 135)
	.map((page) => `${page.route} (${page.description.length})`);
const longTitles = publicPages
	.filter((page) => page.title.length > 65)
	.map((page) => `${page.route} (${page.title.length})`);

console.log(
	`\nDescription lengths: ${Math.min(...descriptionLengths)}–${Math.max(...descriptionLengths)}`,
);
console.log(
	`Title lengths: ${Math.min(...titleLengths)}–${Math.max(...titleLengths)}`,
);
if (shortDescriptions.length > 0) {
	console.log(`Descriptions under 135 (${shortDescriptions.length}):`);
	for (const line of shortDescriptions) console.log(`  · ${line}`);
}
if (longTitles.length > 0) {
	console.log(`Titles over 65 (${longTitles.length}):`);
	for (const line of longTitles) console.log(`  · ${line}`);
}

console.log(`\nPublic pages: ${publicPages.length}`);
console.log(`Problems: ${failures.length}`);
for (const failure of failures) console.log(`  ✗ ${failure}`);
if (failures.length === 0) console.log("  ✓ all SEO checks passed");
process.exitCode = failures.length === 0 ? 0 : 1;
