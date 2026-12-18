#!/usr/bin/env node
/**
 * Lightweight coupled-rhythm and anti-clutter validation for the OpenMind
 * design system. Resolves the --u equations from tokens.css and checks the
 * structural rules documented in DESIGN_SYSTEM.md.
 *
 * Usage: node scripts/validate-design-system.mjs
 * Reuse in another site with OPENMIND_DESIGN_ROOT=/path/to/project.
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const SCRIPT_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const stripComments = (css) =>
	css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/<!--[\s\S]*?-->/g, "");

export function parseTokens(css) {
	const map = new Map();
	for (const match of stripComments(css).matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/gi)) {
		map.set(match[1].trim(), match[2].replace(/\s+/g, " ").trim());
	}
	return map;
}

function splitTopLevel(value, delimiter = ",") {
	const parts = [];
	let depth = 0;
	let start = 0;
	for (let index = 0; index < value.length; index += 1) {
		const char = value[index];
		if (char === "(") depth += 1;
		else if (char === ")") depth -= 1;
		else if (char === delimiter && depth === 0) {
			parts.push(value.slice(start, index).trim());
			start = index + 1;
		}
	}
	parts.push(value.slice(start).trim());
	return parts;
}

function unwrapFunction(value, name) {
	if (!value.startsWith(`${name}(`)) return null;
	let depth = 0;
	for (let index = name.length; index < value.length; index += 1) {
		if (value[index] === "(") depth += 1;
		else if (value[index] === ")") {
			depth -= 1;
			if (depth === 0) {
				return index === value.length - 1 ? value.slice(name.length + 1, -1) : null;
			}
		}
	}
	return null;
}

function substituteVars(value, tokens, seen) {
	let output = "";
	let cursor = 0;
	while (cursor < value.length) {
		const start = value.indexOf("var(", cursor);
		if (start === -1) {
			output += value.slice(cursor);
			break;
		}
		output += value.slice(cursor, start);
		let depth = 0;
		let end = start + 3;
		for (; end < value.length; end += 1) {
			if (value[end] === "(") depth += 1;
			else if (value[end] === ")") {
				depth -= 1;
				if (depth === 0) break;
			}
		}
		if (depth !== 0) throw new Error(`Unclosed var() in "${value}"`);
		const inner = value.slice(start + 4, end).trim();
		const [name, ...fallbackParts] = splitTopLevel(inner);
		const fallback = fallbackParts.join(",").trim();
		const resolved = resolveToken(name.trim(), tokens, seen);
		if (resolved) {
			output += `${resolved.value}${resolved.unit}`;
		} else if (fallback) {
			output += fallback;
		} else {
			throw new Error(`Unknown token ${name}`);
		}
		cursor = end + 1;
	}
	return output;
}

function evaluateNumeric(input) {
	let text = input.trim();
	for (;;) {
		const calcInner = unwrapFunction(text, "calc");
		if (calcInner !== null) {
			text = calcInner.trim();
			continue;
		}
		const clampInner = unwrapFunction(text, "clamp");
		if (clampInner !== null) {
			const parts = splitTopLevel(clampInner);
			text = parts[Math.floor(parts.length / 2)] ?? parts[0];
			continue;
		}
		break;
	}

	const tokenPattern = /^(?:\d+\.?\d*|\.\d+)(?:[a-z%]+)?/i;
	const tokens = [];
	let cursor = 0;
	while (cursor < text.length) {
		const char = text[cursor];
		if (/\s/.test(char)) {
			cursor += 1;
			continue;
		}
		if ("()+-*/".includes(char)) {
			tokens.push({ type: char });
			cursor += 1;
			continue;
		}
		const match = text.slice(cursor).match(tokenPattern);
		if (!match) {
			throw new Error(`Cannot parse numeric expression "${input}" near "${text.slice(cursor)}"`);
		}
		const raw = match[0];
		const parts = raw.match(/^([0-9.]+)([a-z%]*)$/i);
		tokens.push({
			type: "num",
			value: Number.parseFloat(parts[1]),
			unit: (parts[2] || "").toLowerCase(),
		});
		cursor += raw.length;
	}

	let position = 0;
	const peek = () => tokens[position];
	const parseExpression = () => {
		let left = parseTerm();
		while (peek()?.type === "+" || peek()?.type === "-") {
			const operator = tokens[position++].type;
			const right = parseTerm();
			if (left.unit && right.unit && left.unit !== right.unit) {
				throw new Error(`Unit mismatch in "${input}"`);
			}
			left = {
				value: operator === "+" ? left.value + right.value : left.value - right.value,
				unit: left.unit || right.unit,
			};
		}
		return left;
	};
	const parseTerm = () => {
		let left = parseFactor();
		while (peek()?.type === "*" || peek()?.type === "/") {
			const operator = tokens[position++].type;
			const right = parseFactor();
			if (operator === "*") {
				if (left.unit && right.unit) throw new Error(`Unit product in "${input}"`);
				left = { value: left.value * right.value, unit: left.unit || right.unit };
			} else {
				if (right.unit) throw new Error(`Unit divisor in "${input}"`);
				left = { value: left.value / right.value, unit: left.unit };
			}
		}
		return left;
	};
	const parseFactor = () => {
		const token = tokens[position++];
		if (!token) throw new Error(`Unexpected end of expression "${input}"`);
		if (token.type === "(") {
			const value = parseExpression();
			if (tokens[position++]?.type !== ")") {
				throw new Error(`Missing ) in "${input}"`);
			}
			return value;
		}
		if (token.type === "+") return parseFactor();
		if (token.type === "-") {
			const value = parseFactor();
			return { value: -value.value, unit: value.unit };
		}
		if (token.type === "num") return { value: token.value, unit: token.unit };
		throw new Error(`Unexpected token in "${input}"`);
	};

	const result = parseExpression();
	if (position !== tokens.length) throw new Error(`Trailing tokens in "${input}"`);
	return result;
}

export function resolveToken(name, tokens, seen = new Set()) {
	const raw = tokens.get(name);
	if (raw === undefined) return null;
	if (seen.has(name)) throw new Error(`Circular token reference: ${name}`);
	seen.add(name);
	const substituted = substituteVars(raw, tokens, seen);
	seen.delete(name);
	const result = { ...evaluateNumeric(substituted), raw };
	return result;
}

function walkFiles(directory, extensions) {
	if (!existsSync(directory)) return [];
	const files = [];
	for (const entry of readdirSync(directory)) {
		const full = join(directory, entry);
		const stats = statSync(full);
		if (stats.isDirectory()) {
			files.push(...walkFiles(full, extensions));
		} else if (extensions.some((extension) => entry.endsWith(extension))) {
			files.push(full);
		}
	}
	return files;
}

function stripAstroBlocks(source) {
	return source
		.replace(/<style\b[\s\S]*?<\/style>/gi, "")
		.replace(/<script\b[\s\S]*?<\/script>/gi, "")
		.replace(/<!--[\s\S]*?-->/g, "");
}

function styleSource(file) {
	const raw = readFileSync(file, "utf8");
	if (!file.endsWith(".astro")) return raw;
	return [...raw.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)]
		.map((match) => match[1])
		.join("\n");
}

function cssRuleBlocks(css) {
	const blocks = [];
	for (const match of stripComments(css).matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
		const selector = match[1].replace(/\s+/g, " ").trim();
		if (!selector || selector.startsWith("@")) continue;
		if (/^(?:from|to|\d+(?:\.\d+)?%)$/.test(selector)) continue;
		blocks.push({ selector, body: match[2] });
	}
	return blocks;
}

export function validateDesignSystem(root = SCRIPT_ROOT) {
	const errors = [];
	const fail = (message) => errors.push(message);
	const read = (relativePath) => readFileSync(join(root, relativePath), "utf8");

	const tokensCss = read("src/styles/tokens.css");
	const globalCss = read("src/styles/global.css");
	const designSystem = read("DESIGN_SYSTEM.md");
	const agents = read("AGENTS.md");
	const sectionHeading = read("src/components/SectionHeading.astro");
	const indexFeed = read("src/components/editorial/IndexFeed.astro");
	const coursePreview = read("src/components/editorial/CoursePreview.astro");
	const tokens = parseTokens(tokensCss);

	const numeric = (name) => {
		try {
			const result = resolveToken(`--${name}`, tokens);
			if (!result) {
				fail(`Missing token --${name}`);
				return null;
			}
			return result;
		} catch (error) {
			fail(error.message);
			return null;
		}
	};
	const expectPx = (name, expected) => {
		const result = numeric(name);
		if (!result) return null;
		if (result.unit !== "px" || Math.abs(result.value - expected) > 0.01) {
			fail(`--${name} resolves to ${result.value}${result.unit}, expected ${expected}px`);
		}
		return result;
	};

	// 1. Coupled --u equations.
	const base = expectPx("u", 8);
	const unitTokens = [
		["om-gutter-mobile", 24],
		["om-gutter-tablet", 48],
		["om-gutter-desktop", 80],
		["om-content-max", 1440],
		["om-card-padding-compact", 24],
		["om-card-padding-featured", 40],
		["om-grid-gap", 32],
		["om-section-gap-sm", 72],
		["om-section-gap-md", 112],
		["om-section-gap-lg", 144],
		["om-parallax-range-sm", 16],
		["om-parallax-range-lg", 24],
		["om-parallax-range", 16],
	];
	for (const [name, expected] of unitTokens) {
		const raw = tokens.get(`--${name}`) ?? "";
		if (!raw.includes("var(--u)") && name !== "om-parallax-range") {
			fail(`--${name} must be expressed as a multiple of --u (got "${raw}")`);
		}
		const result = expectPx(name, expected);
		if (result && base && Number.isInteger(result.value / base.value) === false) {
			fail(`--${name} (${result.value}px) is not an integer multiple of --u (${base.value}px)`);
		}
		if (result && result.unit === "px" && !Number.isInteger(Math.round((result.value / 8) * 1000) / 1000)) {
			fail(`--${name} (${result.value}px) must be a multiple of 8px`);
		}
	}

	// 2. Ratio rule: compact card padding < dense grid gap; measure clamp.
	const compactPad = expectPx("om-card-padding-compact", 24);
	const gridGap = expectPx("om-grid-gap", 32);
	const featuredPad = expectPx("om-card-padding-featured", 40);
	if (compactPad && gridGap && compactPad.value >= gridGap.value) {
		fail("Card inner padding (--om-card-padding-compact) must be smaller than inter-card gutters (--om-grid-gap) on dense grids");
	}
	if (featuredPad && gridGap && featuredPad.value <= gridGap.value) {
		fail("Featured split card padding must remain larger than the dense grid gap");
	}
	const feedMasonry = indexFeed.match(/\.feed__masonry\s*\{[^}]*\}/)?.[0] ?? "";
	if (!/column-gap:\s*var\(--grid-gap\)/.test(feedMasonry)) {
		fail("News masonry .feed__masonry must use var(--grid-gap) for inter-card gutters");
	}

	const measureMin = tokens.get("--om-measure-min");
	const measureMax = tokens.get("--om-measure-max");
	const measureRaw = tokens.get("--measure") ?? "";
	if (measureMin !== "60ch" || measureMax !== "65ch") {
		fail("Editorial measure tokens must clamp to 60ch–65ch");
	}
	if (!/clamp\(\s*var\(--om-measure-min\)/.test(measureRaw) || !measureRaw.includes("var(--om-measure-max)")) {
		fail("--measure must clamp between --om-measure-min and --om-measure-max");
	}
	const measure = numeric("measure");
	const measureWide = numeric("measure-wide");
	for (const [name, result] of [["measure", measure], ["measure-wide", measureWide]]) {
		if (!result || result.unit !== "ch" || result.value < 60 || result.value > 65) {
			fail(`--${name} resolves to ${result?.value}${result?.unit}, outside the 60ch–65ch measure`);
		}
	}
	if (!/\.lead\s*\{[^}]*max-width:\s*var\(--measure\)/s.test(globalCss)) {
		fail(".lead must use max-width: var(--measure)");
	}

	// 3. Heading anchor and restrained secondary scale.
	if (!tokens.get("--om-heading-max")?.includes("var(--om-reference-heading-size)")) {
		fail("--om-heading-max must anchor to --om-reference-heading-size");
	}
	const reference = expectPx("om-reference-heading-size", 32);
	const headingMax = expectPx("om-heading-max", 32);
	const ratio = numeric("om-type-ratio");
	if (!ratio || ratio.value < 1.2 || ratio.value > 1.25) {
		fail(`--om-type-ratio must sit in the 1.2–1.25 range (got ${ratio?.value})`);
	}
	const step1 = expectPx("om-heading-step-1", 32);
	const step2 = numeric("om-heading-step-2");
	const step3 = numeric("om-heading-step-3");
	if (step1 && step2 && ratio) {
		const ratio12 = step1.value / step2.value;
		if (ratio12 < 1.2 - 0.01 || ratio12 > 1.25 + 0.01) {
			fail(`Heading step ratio ${ratio12.toFixed(3)} must be 1.2–1.25`);
		}
	}
	if (step2 && step3 && ratio) {
		const ratio23 = step2.value / step3.value;
		if (ratio23 < 1.2 - 0.01 || ratio23 > 1.25 + 0.01) {
			fail(`Secondary heading ratio ${ratio23.toFixed(3)} must be 1.2–1.25`);
		}
	}
	if (headingMax && reference && Math.abs(headingMax.value - reference.value) > 0.01) {
		fail("--om-heading-max must match the reference heading size");
	}
	for (const [name, expected] of [
		["om-leading-step-1", 1.18],
		["om-leading-step-2", 1.22],
		["om-leading-step-3", 1.35],
	]) {
		const result = numeric(name);
		if (!result || Math.abs(result.value - expected) > 0.001) {
			fail(`--${name} must be ${expected}`);
		}
	}
	const sectionHeadingCss = sectionHeading.match(/\.section-heading h2\s*\{[^}]*\}/)?.[0] ?? "";
	if (!sectionHeadingCss.includes("var(--text-h2)") || !sectionHeadingCss.includes("var(--leading-heading)")) {
		fail("The reference section heading must use --text-h2 and paired --leading-heading");
	}

	// 4. Anti-clutter: no eyebrow/kicker markup outside scientific contexts.
	for (const file of walkFiles(join(root, "src"), [".astro", ".tsx"])) {
		const source = stripAstroBlocks(readFileSync(file, "utf8"));
		const tags = source.match(/<[^>]+>/g) ?? [];
		for (const tag of tags) {
			const hasClass =
				/\b(?:class|className)\s*=|class:list\s*=/.test(tag) &&
				/\b(?:eyebrow|kicker)\b/i.test(tag);
			if (hasClass && !tag.includes("data-scientific-context")) {
				fail(`${relative(root, file)} uses an eyebrow/kicker class above content outside a scientific context`);
				break;
			}
		}
	}

	// 5. Sticky or top-aligned rails on asymmetric two-column sections.
	if (!/\.om-split\s*\{[^}]*align-items:\s*start/s.test(globalCss)) {
		fail("global.css must define .om-split with align-items: start");
	}
	if (!/\.om-sticky-rail\s*\{[^}]*position:\s*sticky/s.test(globalCss) || !/\.om-sticky-rail\s*\{[^}]*align-self:\s*start/s.test(globalCss)) {
		fail("global.css must define .om-sticky-rail with sticky positioning and align-self: start");
	}
	if (
		!/\.course-preview__grid\s*\{[^}]*align-items:\s*start/s.test(coursePreview) ||
		!/\.course-preview__copy\s*\{[^}]*position:\s*sticky/s.test(coursePreview)
	) {
		fail("CoursePreview must keep its asymmetric rail top-aligned and sticky on desktop");
	}
	for (const file of walkFiles(join(root, "src"), [".astro", ".css", ".tsx"])) {
		const rel = relative(root, file);
		if (/SiteHeader|SectionBar/.test(rel)) continue;
		const source = readFileSync(file, "utf8");
		if (/position:\s*sticky/.test(source)) {
			if (!/align-items:\s*start|align-self:\s*start/.test(source)) {
				fail(`${rel}: sticky rail must be paired with top alignment (align-items/align-self: start)`);
			}
		}
	}

	// 6. Transform-based choreography must have reduced-motion fallbacks.
	const choreographyPattern =
		/@keyframes\b|IntersectionObserver\b|translate3d\(|\.animate\(|ScrollTrigger\b|data-news-reveal|data-door\b/;
	for (const file of walkFiles(join(root, "src"), [".astro", ".ts", ".tsx", ".css"])) {
		const rel = relative(root, file);
		const source = readFileSync(file, "utf8");
		if (choreographyPattern.test(source) && !/prefers-reduced-motion/.test(source)) {
			fail(`${rel}: transform-based choreography must include a prefers-reduced-motion fallback`);
		}
	}
	for (const required of [
		["src/pages/index.astro", "--om-parallax-range"],
		["src/components/editorial/ScrubStory.astro", "--om-parallax-range-lg"],
		["src/components/repos/TopReposShowcase.astro", "--om-parallax-range-lg"],
		["src/scripts/motion.ts", "--om-parallax-range-lg"],
	]) {
		if (!read(required[0]).includes(required[1])) {
			fail(`${required[0]} must read the shared ${required[1]} cap`);
		}
	}

	// 7. Visual hierarchy, page balance and typographic discipline.
	const leadingDisplay = numeric("leading-display");
	const leadingHeading = numeric("leading-heading");
	const leadingBody = numeric("leading-body");
	const leadingBodyCompact = numeric("leading-body-compact");
	if (!leadingDisplay || leadingDisplay.value < 1.14) {
		fail("--leading-display must resolve to at least 1.14");
	}
	if (!leadingHeading || leadingHeading.value < 1.2) {
		fail("--leading-heading must resolve to at least 1.2");
	}
	if (
		!leadingBody ||
		leadingBody.value < 1.55 ||
		!leadingBodyCompact ||
		leadingBodyCompact.value < 1.55
	) {
		fail("Body leading tokens must resolve to at least 1.55");
	}
	for (const token of ["text-body", "text-body-lg", "text-lead", "text-ui", "text-small", "text-label", "text-caption", "text-chat", "text-chat-ui"]) {
		if (!tokens.get(`--${token}`)?.includes("var(--u)")) {
			fail(`--${token} must derive from --u`);
		}
	}
	for (const token of ["tracking-display", "tracking-heading"]) {
		if (!/var\(--om-tracking-/.test(tokens.get(`--${token}`) ?? "")) {
			fail(`--${token} must derive from the shared tracking token`);
		}
	}
	for (const token of [
		"om-pill-padding-inline",
		"om-pill-padding-inline-lg",
		"om-pill-padding-block",
		"om-pill-padding-block-sm",
		"om-pill-gap",
	]) {
		if (!tokens.get(`--${token}`)?.includes("var(--u)")) {
			fail(`--${token} must derive from --u`);
		}
	}
	if (!/\.om-pill\s*\{[^}]*white-space:\s*nowrap/s.test(globalCss)) {
		fail("global.css must define .om-pill with white-space: nowrap");
	}

	const cssFiles = walkFiles(join(root, "src"), [".css", ".astro"]);
	const headingSelectorPattern = /(^|[\s,>+~:(])h[1-6](?![-\w])/;
	const h1SelectorPattern = /(^|[\s,>+~:(])h1(?![-\w])|\.(?:display|headline)(?![-\w])/;
	const headingClassPattern = /\.(?:pm-section__title|scam-result__heading|article-footer__title)(?![-\w])/;
	const paragraphSelectorPattern = /(^|[\s,>+~:(])p(?![-\w])/;
	const resolveLineHeight = (value) => {
		const clean = value.replace(/!important/g, "").trim();
		const varMatch = clean.match(/^var\((--[a-z0-9-]+)\)$/i);
		if (varMatch) {
			const resolved = resolveToken(varMatch[1], tokens);
			return resolved?.value ?? null;
		}
		const numericMatch = clean.match(/^(\d+(?:\.\d+)?)$/);
		return numericMatch ? Number.parseFloat(numericMatch[1]) : null;
	};
	for (const file of cssFiles) {
		const rel = relative(root, file);
		if (rel === "src/styles/tokens.css") continue;
		for (const rule of cssRuleBlocks(styleSource(file))) {
			const { selector, body } = rule;
			const isHeading = headingSelectorPattern.test(selector) || headingClassPattern.test(selector);
			if (isHeading) {
				const fontSize = body.match(/font-size\s*:\s*([^;]+);/)?.[1]?.replace(/!important/g, "").trim();
				if (fontSize) {
					const pxValues = [...fontSize.matchAll(/(\d+(?:\.\d+)?)px/g)].map((match) => Number.parseFloat(match[1]));
					const calcUnitValues = [...fontSize.matchAll(/calc\(var\(--u\)\s*\*\s*(\d+(?:\.\d+)?)\)/g)].map(
						(match) => Number.parseFloat(match[1]) * 8,
					);
					const maxPx = Math.max(0, ...pxValues, ...calcUnitValues);
					const capped =
						fontSize.includes("var(--om-heading-max)") ||
						fontSize.includes("var(--text-h") ||
						fontSize.includes("var(--text-display");
					if (!capped && maxPx > 32) {
						fail(`${rel} | ${selector}: heading font-size exceeds --om-heading-max`);
					}
					if (/^\d+(?:\.\d+)?px/.test(fontSize) && !fontSize.includes("var(")) {
						fail(`${rel} | ${selector}: font-size must use shared tokens, not literal px`);
					}
				}
				for (const match of body.matchAll(/line-height\s*:\s*([^;]+);/g)) {
					const rawValue = match[1].replace(/!important/g, "").trim();
					if (!rawValue.startsWith("var(--leading-")) {
						fail(`${rel} | ${selector}: heading line-height must use a shared leading token`);
						continue;
					}
					const value = resolveLineHeight(rawValue);
					if (value === null) continue;
					const threshold = h1SelectorPattern.test(selector) ? 1.14 : 1.2;
					if (value < threshold - 0.001) {
						fail(`${rel} | ${selector}: heading line-height ${value} is below ${threshold}`);
					}
				}
				for (const match of body.matchAll(/letter-spacing\s*:\s*([^;]+);/g)) {
					const rawValue = match[1].replace(/!important/g, "").trim();
					if (!rawValue.startsWith("var(--tracking-") && !["inherit", "normal", "0"].includes(rawValue)) {
						fail(`${rel} | ${selector}: heading tracking must use a shared tracking token`);
					}
				}
			} else {
				if (paragraphSelectorPattern.test(selector)) {
					for (const match of body.matchAll(/line-height\s*:\s*([^;]+);/g)) {
						const rawValue = match[1].replace(/!important/g, "").trim();
						if (!rawValue.startsWith("var(--leading-")) {
							fail(`${rel} | ${selector}: body line-height must use a shared leading token`);
							continue;
						}
						const value = resolveLineHeight(rawValue);
						if (value !== null && value < 1.55 - 0.001) {
							fail(`${rel} | ${selector}: body line-height ${value} is below 1.55`);
						}
					}
				}
			}

			// Remove literal type overrides outside tokens.css.
			for (const match of body.matchAll(/line-height\s*:\s*([^;]+);/g)) {
				const value = match[1].replace(/!important/g, "").trim();
				if (!value.startsWith("var(--leading-") && !["inherit", "normal"].includes(value)) {
					fail(`${rel} | ${selector}: line-height must use a shared leading token`);
				}
			}
			for (const match of body.matchAll(/letter-spacing\s*:\s*([^;]+);/g)) {
				const value = match[1].replace(/!important/g, "").trim();
				if (!value.startsWith("var(--tracking-") && !["inherit", "normal", "0"].includes(value)) {
					fail(`${rel} | ${selector}: tracking must use a shared tracking token`);
				}
			}
			for (const match of body.matchAll(/font-size\s*:\s*([^;]+);/g)) {
				const value = match[1].replace(/!important/g, "").trim();
				if (
					!/var\(|calc\(|clamp\(|min\(|max\(/.test(value) &&
					!["inherit", "normal", "initial", "unset"].includes(value) &&
					!value.endsWith("em") &&
					!value.endsWith("%") &&
					!value.endsWith("pt")
				) {
					fail(`${rel} | ${selector}: font-size must derive from --u tokens`);
				}
			}

			// Action pills and chip-like labels must never wrap their label.
			const isPillRadius =
				/border(?:-[a-z]+)?-radius\s*:\s*(?:var\(--(?:radius-pill|md-sys-shape-corner-full)\)|9999px)/.test(body);
			if (isPillRadius) {
				const nonActionPill =
					/::before|::after|icon|mark|dot|spinner|track|meter|progress|stepper|search|field|input|toggle|close|summary|num|pill-bar|pm-tabs\b|scam-steps|chat__steps|syllabus__index|section-bar__track|scam-finder__(?:clear|arrow)/.test(
						selector,
					);
				if (!nonActionPill && !/white-space\s*:\s*nowrap/.test(body)) {
					fail(`${rel} | ${selector}: action pill must declare white-space: nowrap`);
				}
				for (const match of body.matchAll(/padding(?:-[a-z]+)?\s*:\s*([^;]+);/g)) {
					const padding = match[1];
					if (/\d+(?:\.\d+)?(?:px|rem)/.test(padding)) {
						fail(`${rel} | ${selector}: pill padding must derive from --u tokens`);
					}
				}
			}
		}
	}

	// 8. Documentation and agent wiring.
	for (const phrase of [
		"Visual Hierarchy, Page Balance & Typographic Discipline",
		"Coupled rhythm and proportion contract",
		"--u: 8px",
		"calc(var(--u) * 10)",
		"60ch–65ch",
		"--om-type-ratio",
		"1.25",
		"1.14",
		"1.55",
		"white-space: nowrap",
		"On in Edinburgh",
		".om-split",
		".om-sticky-rail",
	]) {
		if (!designSystem.includes(phrase)) {
			fail(`DESIGN_SYSTEM.md must document "${phrase}"`);
		}
	}
	if (!agents.includes("[DESIGN_SYSTEM.md](DESIGN_SYSTEM.md)")) {
		fail("AGENTS.md must link DESIGN_SYSTEM.md");
	}
	if (!agents.includes("Visual Hierarchy, Page Balance & Typographic Discipline")) {
		fail("AGENTS.md must link the Visual Hierarchy, Page Balance & Typographic Discipline principle");
	}

	return { ok: errors.length === 0, errors };
}

const isDirectRun =
	process.argv[1] &&
	pathToFileURL(resolve(process.argv[1])).href === import.meta.url;

if (isDirectRun) {
	const root = process.env.OPENMIND_DESIGN_ROOT
		? resolve(process.env.OPENMIND_DESIGN_ROOT)
		: SCRIPT_ROOT;
	const result = validateDesignSystem(root);
	if (!result.ok) {
		console.error("Design system validation failed:");
		for (const error of result.errors) console.error(`  - ${error}`);
		process.exit(1);
	}
	console.log("Design system validation passed: coupled rhythm, ratios, sticky rails and motion fallbacks");
}
