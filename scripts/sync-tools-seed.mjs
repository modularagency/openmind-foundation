/**
 * Rebuilds the ai_tools section of seed/seed.json from the curated catalogue
 * in src/data/tools/*.json, so the CMS seed and the starter fallback cannot
 * drift away from each other.
 *
 * Usage: npm run sync:tools
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const catalogueDir = path.join(root, "src/data/tools");
const seedPath = path.join(root, "seed/seed.json");

const CATEGORIES = [
	"writing-admin",
	"research-factcheck",
	"images-design",
	"video-audio",
	"meetings-notes",
	"coding-web",
	"learning-accessibility",
	"privacy-local",
	"safety-scams",
];
const PRICING = ["free", "freemium", "paid", "open-source"];
const PRIVACY = ["no-account", "account-required", "local"];

const files = fs
	.readdirSync(catalogueDir)
	.filter((file) => file.endsWith(".json"))
	.sort();

const tools = [];
for (const file of files) {
	const entries = JSON.parse(fs.readFileSync(path.join(catalogueDir, file), "utf8"));
	for (const entry of entries) tools.push({ ...entry, __file: file });
}

const problems = [];
const slugs = new Set();
const urls = new Map();
for (const tool of tools) {
	for (const key of [
		"slug",
		"name",
		"url",
		"category",
		"tags",
		"summary",
		"pricing",
		"privacy",
		"bestFor",
	]) {
		if (tool[key] === undefined || tool[key] === "") {
			problems.push(`${tool.slug ?? "?"} (${tool.__file}) is missing ${key}`);
		}
	}
	if (!CATEGORIES.includes(tool.category)) {
		problems.push(`${tool.slug} has an unknown category: ${tool.category}`);
	}
	if (!PRICING.includes(tool.pricing)) {
		problems.push(`${tool.slug} has an unknown pricing tier: ${tool.pricing}`);
	}
	if (!PRIVACY.includes(tool.privacy)) {
		problems.push(`${tool.slug} has an unknown privacy note: ${tool.privacy}`);
	}
	if (!Array.isArray(tool.tags) || tool.tags.length < 2) {
		problems.push(`${tool.slug} needs at least two tags`);
	}
	if (slugs.has(tool.slug)) problems.push(`duplicate slug: ${tool.slug}`);
	slugs.add(tool.slug);
	const url = tool.url.replace(/\/+$/, "").toLowerCase();
	if (urls.has(url)) {
		problems.push(`duplicate url: ${tool.url} (${urls.get(url)} and ${tool.slug})`);
	}
	urls.set(url, tool.slug);
	if (!/^https:\/\//.test(tool.url)) {
		problems.push(`${tool.slug} does not use an https url`);
	}
}

if (problems.length > 0) {
	console.error(problems.join("\n"));
	process.exit(1);
}

const seed = JSON.parse(fs.readFileSync(seedPath, "utf8"));

const collection = seed.collections.find((item) => item.slug === "ai_tools");
if (!collection) {
	console.error("ai_tools collection missing from the seed");
	process.exit(1);
}

const field = (slug, label, type, extra = {}) => ({
	slug,
	label,
	type,
	...extra,
});

collection.fields = [
	field("name", "Name", "string", { required: true, searchable: true }),
	field("summary", "What it does", "text", { required: true, searchable: true }),
	field("category", "Category", "select", { validation: { options: CATEGORIES } }),
	field("tags", "Tags", "string", {
		searchable: true,
		description: "Comma-separated keywords used by the directory search.",
	}),
	field("pricing", "Pricing", "select", { validation: { options: PRICING } }),
	field("privacy", "Privacy and account", "select", {
		validation: { options: PRIVACY },
	}),
	field("best_for", "Best for", "text", {
		description: "One practical example, in a sentence.",
	}),
	field("url", "Website", "url", { required: true }),
	field("cost_note", "Cost note", "string"),
	field("safety_note", "Safety note", "text"),
	field("logo", "Logo", "image"),
	field("featured", "Feature on homepage", "boolean", { indexed: true }),
];

seed.content.ai_tools = tools.map((tool) => ({
	id: tool.slug,
	status: "published",
	data: {
		name: tool.name,
		summary: tool.summary,
		category: tool.category,
		tags: tool.tags.join(", "),
		pricing: tool.pricing,
		privacy: tool.privacy,
		best_for: tool.bestFor,
		url: tool.url,
		...(tool.safetyNote ? { safety_note: tool.safetyNote } : {}),
		featured: tool.featured === true,
	},
}));

fs.writeFileSync(seedPath, `${JSON.stringify(seed, null, "\t")}\n`);

const byCategory = {};
for (const tool of tools) byCategory[tool.category] = (byCategory[tool.category] ?? 0) + 1;
console.log(`Synced ${tools.length} tools into seed/seed.json`);
console.log(byCategory);
