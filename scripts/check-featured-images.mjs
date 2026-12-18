#!/usr/bin/env node
/**
 * check-featured-images.mjs — guard against recycled or templated article art.
 *
 * Checks:
 *   1. Every referenced article image exists in public/ (for published posts).
 *   2. No two articles share an image src or byte-identical image file.
 *   3. Recent Vettriano hero prompts do not reuse the same subject/wardrobe/prop/
 *      composition template (e.g. "older woman from behind, grey cardigan, mug,
 *      right third plain wall").
 *
 * Usage: node scripts/check-featured-images.mjs [--seed seed/seed.json]
 *        [--log vettriano-log.json] [--public public] [--recent 6] [--json]
 */

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { pathToFileURL } from "node:url";

const DEFAULT_SEED = "seed/seed.json";
const DEFAULT_LOG = "vettriano-log.json";
const DEFAULT_PUBLIC = "public";

const HERO_TEMPLATE_MARKERS = [
  ["older-woman", /\bolder woman\b/i],
  ["older-man", /\bolder man\b/i],
  ["seen-from-behind", /\bfrom behind\b/i],
  ["grey-cardigan", /\bgrey(?: wool)? cardigan\b/i],
  ["ceramic-mug", /\b(?:ceramic )?mug\b/i],
  ["left-of-centre", /\bleft of cent(?:re|er)\b/i],
  ["right-third-plain-wall", /\bright third (?:plain|quiet|calm) (?:painted )?wall\b/i],
  ["kitchen-or-hall-table", /\b(?:kitchen|hall) table\b/i],
  ["north-window", /\bnorth[- ]facing (?:window|daylight)\b/i],
  ["desk-lamp", /\bdesk lamp\b/i],
];

function sha256(buffer) {
  return crypto.createHash("sha256").update(buffer).digest("hex");
}

function localImagePath(src, publicDir) {
  if (typeof src !== "string") return null;
  if (!src.startsWith("/") || src.startsWith("//")) return null;
  const clean = src.split("?")[0].split("#")[0];
  const relative = clean.replace(/^\/+/, "");
  return path.join(publicDir, relative);
}

function collectEntryImages(entry) {
  const images = [];
  const data = entry.data ?? entry;
  const featured = data.featured_image;
  if (featured) {
    images.push({
      slug: entry.slug ?? entry.id,
      status: entry.status ?? "published",
      slot: "featured",
      src: typeof featured === "string" ? featured : featured.src,
    });
  }
  if (Array.isArray(data.body)) {
    data.body.forEach((block, index) => {
      if (block && block._type === "image" && block.src) {
        images.push({
          slug: entry.slug ?? entry.id,
          status: entry.status ?? "published",
          slot: `inline-${index + 1}`,
          src: block.src,
        });
      }
    });
  }
  return images;
}

export function auditSeedImages({ seed, publicDir = DEFAULT_PUBLIC }) {
  const posts = seed?.content?.news_posts ?? [];
  const usages = [];
  for (const entry of posts) usages.push(...collectEntryImages(entry));

  const failures = [];
  const warnings = [];
  const byHash = new Map();
  const bySrc = new Map();

  for (const usage of usages) {
    const filePath = localImagePath(usage.src, publicDir);
    let hash = null;
    let bytes = null;
    let exists = null;
    if (filePath) {
      exists = fs.existsSync(filePath);
      if (exists) {
        const buffer = fs.readFileSync(filePath);
        hash = sha256(buffer);
        bytes = buffer.length;
      } else if (usage.status === "published") {
        failures.push({
          code: "missing-image",
          slug: usage.slug,
          slot: usage.slot,
          src: usage.src,
          message: `${usage.slug} (${usage.slot}) references missing file ${usage.src}`,
        });
      } else {
        warnings.push({
          code: "missing-draft-image",
          slug: usage.slug,
          slot: usage.slot,
          src: usage.src,
          message: `${usage.slug} draft (${usage.slot}) references missing file ${usage.src}`,
        });
      }
    }

    usage.hash = hash;
    usage.bytes = bytes;
    usage.exists = exists;

    if (typeof usage.src === "string" && usage.src) {
      const list = bySrc.get(usage.src) ?? [];
      list.push(usage);
      bySrc.set(usage.src, list);
    }
    if (hash) {
      const list = byHash.get(hash) ?? [];
      list.push(usage);
      byHash.set(hash, list);
    }
  }

  for (const [src, list] of bySrc) {
    const slugs = [...new Set(list.map((u) => u.slug))];
    if (slugs.length > 1) {
      failures.push({
        code: "shared-image-src",
        src,
        slugs,
        message: `Shared image src ${src} is used by ${slugs.join(", ")}`,
      });
    }
  }

  for (const [hash, list] of byHash) {
    const slugs = [...new Set(list.map((u) => u.slug))];
    if (slugs.length > 1) {
      failures.push({
        code: "duplicate-image-hash",
        hash,
        slugs,
        message: `Duplicate image bytes (${hash.slice(0, 12)}…) shared by ${slugs.join(", ")}`,
      });
    }
  }

  return { usages, failures, warnings };
}

export function heroTemplateMarkers(prompt) {
  const text = String(prompt ?? "");
  const markers = HERO_TEMPLATE_MARKERS.filter(([, pattern]) => pattern.test(text)).map(
    ([name]) => name,
  );
  return markers;
}

export function auditHeroPrompts(entries, { recent = 6 } = {}) {
  const failures = [];
  const warnings = [];
  const latestBySlug = new Map();
  for (const entry of entries ?? []) {
    if (entry?.slot !== "hero") continue;
    latestBySlug.set(entry.slug, entry);
  }
  const heroes = [...latestBySlug.values()].slice(-recent).map((entry) => ({
    slug: entry.slug,
    prompt: entry.prompt ?? "",
    markers: heroTemplateMarkers(entry.prompt),
    seedAxes: entry.seedAxes ?? null,
  }));

  for (let i = 0; i < heroes.length; i += 1) {
    for (let j = i + 1; j < heroes.length; j += 1) {
      const a = heroes[i];
      const b = heroes[j];
      const shared = a.markers.filter((marker) => b.markers.includes(marker));
      if (shared.length >= 3) {
        failures.push({
          code: "hero-template-repeat",
          slugs: [a.slug, b.slug],
          shared,
          message: `Hero prompts for ${a.slug} and ${b.slug} share ${shared.length} template markers: ${shared.join(", ")}`,
        });
      } else if (shared.length === 2) {
        warnings.push({
          code: "hero-template-overlap",
          slugs: [a.slug, b.slug],
          shared,
          message: `Hero prompts for ${a.slug} and ${b.slug} share template markers: ${shared.join(", ")}`,
        });
      }
    }
  }

  return { heroes, failures, warnings };
}

export function runAudit({ seedPath, logPath, publicDir, recent }) {
  const seed = JSON.parse(fs.readFileSync(seedPath, "utf8"));
  const log = fs.existsSync(logPath) ? JSON.parse(fs.readFileSync(logPath, "utf8")) : { entries: [] };
  const images = auditSeedImages({ seed, publicDir });
  const prompts = auditHeroPrompts(log.entries ?? [], { recent });
  return {
    images: { usages: images.usages, failures: images.failures, warnings: images.warnings },
    prompts,
    failures: [...images.failures, ...prompts.failures],
    warnings: [...images.warnings, ...prompts.warnings],
  };
}

function parseArgs(argv) {
  const args = {
    seedPath: DEFAULT_SEED,
    logPath: DEFAULT_LOG,
    publicDir: DEFAULT_PUBLIC,
    recent: 6,
    json: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--seed") args.seedPath = argv[++i];
    else if (arg === "--log") args.logPath = argv[++i];
    else if (arg === "--public") args.publicDir = argv[++i];
    else if (arg === "--recent") args.recent = Number.parseInt(argv[++i], 10);
    else if (arg === "--json") args.json = true;
    else throw new Error(`Unknown option: ${arg}`);
  }
  return args;
}

function main() {
  try {
    const args = parseArgs(process.argv.slice(2));
    const result = runAudit(args);
    if (args.json) {
      console.log(JSON.stringify(result, null, 2));
    } else {
      const localCount = result.images.usages.filter((u) => u.exists).length;
      console.log(
        `Image uniqueness: ${localCount} local references, ${result.prompts.heroes.length} recent hero prompts checked.`,
      );
      for (const failure of result.failures) console.log(`  FAIL [${failure.code}] ${failure.message}`);
      for (const warning of result.warnings) console.log(`  WARN [${warning.code}] ${warning.message}`);
      if (result.failures.length === 0) {
        console.log(`PASS (${result.warnings.length} warning${result.warnings.length === 1 ? "" : "s"})`);
      }
    }
    process.exit(result.failures.length > 0 ? 1 : 0);
  } catch (error) {
    console.error(`check-featured-images: ${error.message}`);
    process.exit(2);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
