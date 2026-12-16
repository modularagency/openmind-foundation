#!/usr/bin/env node
/**
 * audit-articles.mjs — zero-dependency editorial linter (Node 18+).
 *
 * Supports Markdown/MDX files and EmDash seed JSON (`seed/seed.json`).
 *
 * Usage:
 *   node scripts/audit-articles.mjs [paths...] [--slug <slug>] [--json]
 *
 * Defaults to `seed/seed.json` (or `src/content`) when no path is given.
 *
 * FAIL (exit 1):
 *   - bullet ceiling: more than one list per article
 *   - bold-label stacks / fragment stacks (disguised lists)
 *   - banned slop phrases
 *   - SEO title longer than 60 characters
 *   - meta description longer than 160 characters
 * WARN:
 *   - list size outside 3–6 items / nested bullets
 *   - rationed slop phrases
 *   - US spellings (`uk-english`)
 *   - title shorter than 45, meta description outside 120–155
 */

import fs from "node:fs";
import path from "node:path";
import process from "node:process";

// ---------------------------------------------------------------- constants

const BANNED_SLOP = [
  ["in today's fast-paced world", /in today['’]s fast-paced world/gi],
  ["ever-evolving", /ever-evolving/gi],
  ["whether you're", /whether you['’]re/gi],
  ["game-changer", /\bgame-changer\b/gi],
  ["delve", /\bdelve(s|d)?\b/gi],
  ["tapestry", /\btapestry\b/gi],
  ["testament to", /\btestament to\b/gi],
  ["embark on", /\bembark on\b/gi],
  ["navigate the landscape", /navigate the landscape/gi],
  ["elevate your", /\belevate your\b/gi],
  ["unlock", /\bunlock(s|ed|ing)?\b/gi],
  ["seamless", /\bseamless(ly)?\b/gi],
  ["revolutionize", /\brevolutioniz(e|ed|es|ing)\b/gi],
  ["cutting-edge", /\bcutting-edge\b/gi],
  ["harness the power", /\bharness the power\b/gi],
  ["in conclusion", /\bin conclusion\b/gi],
  ["let's dive in", /let['’]s dive in/gi],
  ["in this article", /\bin this (article|post)\b/gi],
  ["plethora", /\bplethora\b/gi],
  ["myriad", /\bmyriad\b/gi],
  ["as an AI", /\bas an ai\b/gi],
];

const RATIONED_SLOP = [
  ["it's not just X, it's Y", /it['’]s not just [^.!?]{1,80}(?:[—-]|\bnot\b)[^.!?]{1,80}/gi],
  ["furthermore", /\bfurthermore\b/gi],
  ["moreover", /\bmoreover\b/gi],
  ["additionally", /\badditionally\b/gi],
  ["crucial", /\bcrucial\b/gi],
  ["robust", /\brobust\b/gi],
  ["leverage", /\bleverage\b/gi],
  ["vibrant", /\bvibrant\b/gi],
  ["foster", /\bfoster\b/gi],
  ["deep dive", /\bdeep dive\b/gi],
  ["the X landscape", /\bthe [a-z]+ landscape\b/gi],
];

const US_SPELLINGS = [
  [/\bcolor(s|ed|ing)?\b/gi, "colour"],
  [/\banalyz(e|ed|es|ing)\b/gi, "analyse"],
  [/\borganiz(e|ed|es|ing|ation)\b/gi, "organise / organisation"],
  [/\boptimiz(e|ed|es|ing|ation)\b/gi, "optimise / optimisation"],
  [/\butiliz(e|ed|es|ing|ation)\b/gi, "utilise / utilisation"],
  [/\bspecializ(e|ed|es|ing|ation)\b/gi, "specialise / specialisation"],
  [/\bbehavior(al|s)?\b/gi, "behaviour"],
  [/\bcatalog(s|ed)?\b/gi, "catalogue"],
  [/\bcenters?\b/gi, "centre"],
];

const TECH_QUALIFIERS = /\b(computer|software|code|app|application|coding|programming)\s+$/i;

// ---------------------------------------------------------------- helpers

const SEVERITY = { FAIL: "FAIL", WARN: "WARN" };

function cleanInline(text) {
  return text
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function wordCount(text) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  return words.length;
}

function sentenceCount(text) {
  const matches = text.match(/[.!?](?:\s|$)/g);
  return matches ? matches.length : 1;
}

function splitSentences(text) {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function countMatches(text, re) {
  const out = [];
  const rx = new RegExp(re.source, re.flags);
  let m;
  while ((m = rx.exec(text)) !== null) {
    out.push({ text: m[0], index: m.index });
    if (m.index === rx.lastIndex) rx.lastIndex += 1;
  }
  return out;
}

// ---------------------------------------------------------------- parsers

function parseFrontmatter(raw) {
  const text = raw.replace(/^\uFEFF/, "");
  if (!/^---\r?\n/.test(text)) return { data: {}, body: text };
  const end = text.indexOf("\n---", 4);
  if (end === -1) return { data: {}, body: text };
  const fm = text.slice(4, end).replace(/\r/g, "");
  const body = text.slice(end + 4).replace(/^\r?\n/, "");
  const data = {};
  for (const line of fm.split("\n")) {
    const m = line.match(/^([A-Za-z0-9_-]+)\s*:\s*(.*)$/);
    if (!m) continue;
    let value = m[2].trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    data[m[1]] = value;
  }
  return { data, body };
}

function parseMarkdownBlocks(body) {
  const lines = body.replace(/\r\n/g, "\n").split("\n");
  const blocks = [];
  let para = [];
  let paraGap = false;
  let gap = false;
  let inCode = false;

  const flush = () => {
    if (para.length) {
      const text = cleanInline(para.join(" "));
      if (text) blocks.push({ kind: "paragraph", text, gapBefore: paraGap });
      para = [];
      paraGap = false;
    }
  };

  for (const line of lines) {
    if (/^\s*```/.test(line)) {
      flush();
      inCode = !inCode;
      gap = true;
      continue;
    }
    if (inCode) continue;
    if (!line.trim()) {
      flush();
      gap = true;
      continue;
    }
    const heading = line.match(/^(#{1,6})\s+(.*)$/);
    if (heading) {
      flush();
      blocks.push({
        kind: "heading",
        level: heading[1].length,
        text: cleanInline(heading[2]),
        gapBefore: gap,
      });
      gap = false;
      continue;
    }
    const list = line.match(/^(\s*)([-*+]|\d+[.)])\s+(.*)$/);
    if (list) {
      flush();
      blocks.push({
        kind: "list-item",
        indent: list[1].length,
        ordered: /\d/.test(list[2]),
        text: cleanInline(list[3]),
        gapBefore: gap,
      });
      gap = false;
      continue;
    }
    if (/^\s*>\s?/.test(line)) {
      flush();
      const text = cleanInline(line.replace(/^\s*>\s?/, ""));
      if (text) blocks.push({ kind: "paragraph", text, gapBefore: gap });
      gap = false;
      continue;
    }
    if (para.length === 0) paraGap = gap;
    gap = false;
    para.push(line.trim());
  }
  flush();
  return blocks;
}

function blocksFromPortableText(body) {
  const blocks = [];
  for (const b of Array.isArray(body) ? body : []) {
    if (!b || b._type !== "block") continue;
    if (b.style === "code" || b.style === "code-block" || b.style === "pre") continue;
    const text = (b.children || [])
      .filter((c) => !(Array.isArray(c?.marks) && c.marks.includes("code")))
      .map((c) => (typeof c?.text === "string" ? c.text : ""))
      .join("")
      .trim();
    if (!text) continue;
    const firstSpan = (b.children || [])[0];
    const boldLead = Boolean(
      firstSpan &&
        Array.isArray(firstSpan.marks) &&
        firstSpan.marks.some((m) => m === "strong" || m === "b" || m === "bold"),
    );
    if (b.listItem) {
      blocks.push({
        kind: "list-item",
        text,
        ordered: b.listItem === "number",
        indent: Math.max(0, (Number(b.level) || 1) - 1),
        boldLead,
      });
    } else if (b.style && b.style !== "normal") {
      blocks.push({
        kind: "heading",
        level: Number(String(b.style).replace(/\D/g, "")) || 2,
        text,
      });
    } else {
      blocks.push({ kind: "paragraph", text, boldLead });
    }
  }
  return blocks;
}

// ---------------------------------------------------------------- checks

function isBoldLabel(block) {
  const t = block.text.trim();
  if (/^\*\*[^*]+\*\*\s*[:\-—]/.test(t)) return true;
  if (/^\*\*[^*]+:\s*\*\*/.test(t)) return true;
  if (/^\*\*[^*]+\*\*\s+\S/.test(t)) return true;
  if (block.boldLead && /^[^.!?]{1,80}[:.—-]/.test(t)) return true;
  const m = t.match(/^([A-Z0-9][^.:!?\n]{1,55}):\s+\S/);
  if (m) {
    const label = m[1].trim();
    if (label.split(/\s+/).length <= 8) return true;
  }
  return false;
}

function analyseBlocks(blocks) {
  const fail = [];
  const warn = [];

  // list groups
  let listGroups = 0;
  let i = 0;
  while (i < blocks.length) {
    if (blocks[i].kind !== "list-item") {
      i += 1;
      continue;
    }
    const start = i;
    i += 1;
    while (
      i < blocks.length &&
      blocks[i].kind === "list-item" &&
      !blocks[i].gapBefore
    ) {
      i += 1;
    }
    const group = blocks.slice(start, i);
    listGroups += 1;
    const topIndent = Math.min(...group.map((g) => g.indent || 0));
    if (group.some((g) => (g.indent || 0) > topIndent)) {
      warn.push([SEVERITY.WARN, "nested-list", "nested bullets are not allowed; flatten or use prose"]);
    }
    if (group.length < 3 || group.length > 6) {
      warn.push([
        SEVERITY.WARN,
        "list-size",
        `list has ${group.length} item(s); the ceiling is 3–6 parallel items`,
      ]);
    }
  }
  if (listGroups > 1) {
    const items = blocks.filter((b) => b.kind === "list-item").length;
    fail.push([
      SEVERITY.FAIL,
      "bullet-ceiling",
      `${listGroups} lists (${items} items) — max ONE list per article`,
    ]);
  }

  // bold-label stacks (3+ consecutive paragraphs or list items)
  let labelRun = 0;
  let labelStart = -1;
  for (let idx = 0; idx < blocks.length; idx += 1) {
    const b = blocks[idx];
    if (b.kind === "heading") {
      labelRun = 0;
      continue;
    }
    if (isBoldLabel(b)) {
      if (labelRun === 0) labelStart = idx;
      labelRun += 1;
      if (labelRun === 3) {
        fail.push([
          SEVERITY.FAIL,
          "bold-label-stack",
          `3+ consecutive label-style blocks starting at block ${labelStart + 1} ("${b.text.slice(0, 48)}…")`,
        ]);
      }
    } else {
      labelRun = 0;
    }
  }

  // fragment stacks (3+ consecutive short paragraphs, <=12 words)
  let fragRun = 0;
  let fragStart = -1;
  for (let idx = 0; idx < blocks.length; idx += 1) {
    const b = blocks[idx];
    if (b.kind === "heading" || b.kind === "list-item") {
      fragRun = 0;
      continue;
    }
    const short = wordCount(b.text) <= 12 && sentenceCount(b.text) <= 1;
    if (short) {
      if (fragRun === 0) fragStart = idx;
      fragRun += 1;
      if (fragRun === 3) {
        fail.push([
          SEVERITY.FAIL,
          "fragment-stack",
          `3+ consecutive short paragraphs (≤12 words) starting at block ${fragStart + 1} ("${b.text.slice(0, 48)}…")`,
        ]);
      }
    } else {
      fragRun = 0;
    }
  }

  // paragraph length / sentence count / monotone rhythm
  const paragraphs = blocks.filter((b) => b.kind === "paragraph");
  const sentenceSeq = [];
  for (let p = 0; p < paragraphs.length; p += 1) {
    const text = paragraphs[p].text;
    const words = wordCount(text);
    const snippet = text.slice(0, 48);
    if (words > 75) {
      fail.push([
        SEVERITY.FAIL,
        "paragraph-length",
        `paragraph ${p + 1} is ${words} words (hard ceiling 75) — split it ("${snippet}…")`,
      ]);
    }
    const sentences = splitSentences(text);
    if (sentences.length >= 4) {
      warn.push([
        SEVERITY.WARN,
        "paragraph-sentences",
        `paragraph ${p + 1} has ${sentences.length} sentences (target 1–3) — split it ("${snippet}…")`,
      ]);
    }
    for (const sentence of sentences) {
      sentenceSeq.push({ words: wordCount(sentence), paragraph: p + 1 });
    }
  }
  let monotoneRun = false;
  for (let idx = 0; idx + 2 < sentenceSeq.length; idx += 1) {
    const a = sentenceSeq[idx].words;
    const b = sentenceSeq[idx + 1].words;
    const c = sentenceSeq[idx + 2].words;
    const spread = Math.max(a, b, c) - Math.min(a, b, c);
    if (spread <= 4) {
      if (!monotoneRun) {
        warn.push([
          SEVERITY.WARN,
          "monotone-rhythm",
          `3 consecutive sentences within 4 words of each other (${a}, ${b}, ${c} words) — vary sentence length`,
        ]);
      }
      monotoneRun = true;
    } else {
      monotoneRun = false;
    }
  }

  return { fail, warn, listGroups };
}

// ---------------------------------------------------------------- US spelling check

/**
 * Mask material the US-spelling check must ignore: URLs, markdown links,
 * inline code, and verbatim quotes. (Code blocks/spans are already excluded
 * before this is called.)
 */
function sanitiseForUsSpelling(text) {
  return text
    .replace(/https?:\/\/\S+/gi, " ")
    .replace(/www\.\S+/gi, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/`[^`]*`/g, " ")
    .replace(/[“"][^”"]*[”"]/g, " ")
    .replace(/‘[^’]*’/g, " ");
}

function isIdentifierOrFileNameContext(text, index, length) {
  const before = index > 0 ? text[index - 1] : "";
  const after = index + length < text.length ? text[index + length] : "";
  if (before && /[A-Za-z0-9_$-]/.test(before)) return true;
  if (after && /[A-Za-z0-9_$-]/.test(after)) return true;
  if (/[\\/]$/.test(text.slice(0, index))) return true;
  if (/^[\\/]/.test(text.slice(index + length))) return true;
  if (/^\.[a-z0-9]{1,6}\b/i.test(text.slice(index + length))) return true;
  return false;
}

function isProperNounContext(text, index, length) {
  const before = text.slice(0, index);
  const after = text.slice(index + length);
  const word = text.slice(index, index + length);
  const firstUpper = /^[A-Z]/.test(word);
  const atSentenceStart = /(^|[.!?]\s+|\n\s*)$/.test(before);
  if (firstUpper && !atSentenceStart) return true;
  const prevWord = before.match(/([A-Za-z][\w'’-]*)\s*$/);
  if (prevWord && /^[A-Z]/.test(prevWord[1])) return true;
  if (firstUpper && /^[ \t]+[A-Z]/.test(after)) return true;
  return false;
}

function scanUsSpellings(text) {
  const s = sanitiseForUsSpelling(text);
  const hits = new Map();
  const addUs = (word, suggestion) => {
    const key = `${word.toLowerCase()}|${suggestion}`;
    if (!hits.has(key)) hits.set(key, { word, suggestion, count: 0 });
    hits.get(key).count += 1;
  };
  const consider = (word, suggestion, index) => {
    if (isIdentifierOrFileNameContext(s, index, word.length)) return;
    if (isProperNounContext(s, index, word.length)) return;
    addUs(word, suggestion);
  };

  for (const [re, suggestion] of US_SPELLINGS) {
    const rx = new RegExp(re.source, re.flags);
    let m;
    while ((m = rx.exec(s)) !== null) {
      consider(m[0], suggestion, m.index);
      if (m.index === rx.lastIndex) rx.lastIndex += 1;
    }
  }

  const progRe = /\bprogram(s|med|ming)?\b/gi;
  let pm;
  while ((pm = progRe.exec(s)) !== null) {
    const before = s.slice(Math.max(0, pm.index - 28), pm.index);
    if (!TECH_QUALIFIERS.test(before)) consider(pm[0], "programme", pm.index);
    if (pm.index === progRe.lastIndex) progRe.lastIndex += 1;
  }
  return hits;
}

function scanText(text, results, whereLabel) {
  const fail = results.fail;
  const warn = results.warn;

  const lower = text.toLowerCase();
  for (const [label, re] of BANNED_SLOP) {
    const hits = countMatches(lower, re);
    if (hits.length > 0) {
      fail.push([
        SEVERITY.FAIL,
        "slop",
        `${whereLabel}: banned phrase "${label}"${hits.length > 1 ? ` ×${hits.length}` : ""}`,
      ]);
    }
  }

  const rationedCounts = new Map();
  for (const [label, re] of RATIONED_SLOP) {
    const hits = countMatches(lower, re);
    if (hits.length > 0) {
      rationedCounts.set(label, hits.length);
    }
  }
  for (const [label, count] of rationedCounts) {
    if (label === "it's not just X, it's Y" && count > 1) {
      warn.push([SEVERITY.WARN, "rationed-slop", `${whereLabel}: "${label}" used ${count}× (max 1)`]);
    } else if (["furthermore", "moreover", "additionally"].includes(label) && count > 1) {
      warn.push([SEVERITY.WARN, "rationed-slop", `${whereLabel}: "${label}" used ${count}× (max 1)`]);
    } else if (!["furthermore", "moreover", "additionally", "it's not just X, it's Y"].includes(label)) {
      warn.push([SEVERITY.WARN, "rationed-slop", `${whereLabel}: rationed phrase "${label}" — justify or cut`]);
    }
  }

  // US spellings → WARN (uk-english), ignoring URLs, code, quotes, proper nouns
  const usHits = scanUsSpellings(text);
  for (const { word, suggestion, count } of usHits.values()) {
    warn.push([
      SEVERITY.WARN,
      "uk-english",
      `${whereLabel}: US spelling "${word}" → use UK "${suggestion}"${count > 1 ? ` (×${count})` : ""}`,
    ]);
  }
}

function checkMeta(results, title, description, label) {
  const fail = results.fail;
  const warn = results.warn;

  if (typeof title === "string") {
    const t = title.trim();
    if (t.length > 60) {
      fail.push([SEVERITY.FAIL, "seo-title", `${label}: title is ${t.length} chars (>60 hard cap)`]);
    } else if (t.length < 45) {
      warn.push([SEVERITY.WARN, "seo-title", `${label}: title is ${t.length} chars (<45 target)`]);
    }
  }
  if (typeof description === "string") {
    const d = description.trim();
    if (d.length > 160) {
      fail.push([SEVERITY.FAIL, "meta-description", `${label}: meta description is ${d.length} chars (>160 hard cap)`]);
    } else if (d.length < 120 || d.length > 155) {
      warn.push([
        SEVERITY.WARN,
        "meta-description",
        `${label}: meta description is ${d.length} chars (target 120–155)`,
      ]);
    }
  }
}

function runArticle({ label, title, description, blocks }) {
  const results = { fail: [], warn: [] };
  const bodyBlocks = blocks;
  const bodyText = bodyBlocks.map((b) => b.text).join("\n");

  const blockAnalysis = analyseBlocks(bodyBlocks);
  results.fail.push(...blockAnalysis.fail);
  results.warn.push(...blockAnalysis.warn);

  scanText(bodyText, results, "body");
  const metaText = [title, description].filter((v) => typeof v === "string").join("\n");
  if (metaText.trim()) scanText(metaText, results, "title/description");
  checkMeta(results, title, description, "meta");

  return { label, fail: results.fail, warn: results.warn, listGroups: blockAnalysis.listGroups };
}

// ---------------------------------------------------------------- loaders

function loadMarkdownFile(filePath) {
  const raw = fs.readFileSync(filePath, "utf8");
  const { data, body } = parseFrontmatter(raw);
  const title = data.title ?? data.seo_title ?? data.seoTitle ?? "";
  const description =
    data.description ?? data.meta_description ?? data.metaDescription ?? data.summary ?? data.standfirst ?? "";
  const blocks = parseMarkdownBlocks(body);
  return {
    label: `${filePath} (markdown)`,
    title: title || undefined,
    description: description || undefined,
    blocks,
  };
}

function loadSeedEntries(filePath, slugFilter) {
  const seed = JSON.parse(fs.readFileSync(filePath, "utf8"));
  const content = seed?.content ?? seed;
  const news = Array.isArray(content?.news_posts) ? content.news_posts : [];
  const out = [];
  for (const entry of news) {
    const slug = entry.slug ?? entry.id;
    if (slugFilter && slug !== slugFilter) continue;
    const data = entry.data ?? entry;
    out.push({
      label: `${filePath} :: ${slug} (${entry.status ?? "published"})`,
      title: typeof data.title === "string" ? data.title : undefined,
      description:
        typeof data.standfirst === "string"
          ? data.standfirst
          : typeof data.description === "string"
            ? data.description
            : undefined,
      blocks: blocksFromPortableText(data.body),
    });
  }
  return out;
}

function collectFiles(inputPaths) {
  const out = [];
  for (const p of inputPaths) {
    if (!fs.existsSync(p)) {
      console.error(`audit-articles: path not found: ${p}`);
      continue;
    }
    const stat = fs.statSync(p);
    if (stat.isFile()) {
      out.push(p);
    } else if (stat.isDirectory()) {
      for (const name of fs.readdirSync(p)) {
        const full = path.join(p, name);
        const s = fs.statSync(full);
        if (s.isDirectory()) out.push(...collectFiles([full]));
        else if (/\.(md|mdx)$/i.test(name)) out.push(full);
        else if (name.endsWith(".json")) out.push(full);
      }
    }
  }
  return out;
}

// ---------------------------------------------------------------- output

function printResult(result, asJson) {
  if (asJson) return;
  const failCount = result.fail.length;
  const warnCount = result.warn.length;
  const status = failCount > 0 ? "FAIL" : warnCount > 0 ? "WARN" : "PASS";
  console.log(`\n── ${result.label} ── [${status}]`);
  for (const [, code, msg] of result.fail) console.log(`  FAIL  [${code}] ${msg}`);
  for (const [, code, msg] of result.warn) console.log(`  WARN  [${code}] ${msg}`);
}

// ---------------------------------------------------------------- main

function main() {
  const argv = process.argv.slice(2);
  const flags = { json: false, slug: null, help: false };
  const paths = [];
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === "--json") flags.json = true;
    else if (a === "--help" || a === "-h") flags.help = true;
    else if (a === "--slug") {
      flags.slug = argv[i + 1];
      i += 1;
    } else if (a.startsWith("--slug=")) flags.slug = a.slice("--slug=".length);
    else if (a.startsWith("-")) {
      console.error(`audit-articles: unknown option ${a}`);
      process.exitCode = 2;
      return;
    } else paths.push(a);
  }

  if (flags.help) {
    console.log(
      "Usage: node scripts/audit-articles.mjs [paths...] [--slug <slug>] [--json]\n" +
        "Paths may be Markdown/MDX files, seed JSON files, or directories.\n" +
        "Defaults to seed/seed.json when present, otherwise src/content.",
    );
    return;
  }

  let inputs = paths;
  if (inputs.length === 0) {
    if (fs.existsSync("seed/seed.json")) inputs = ["seed/seed.json"];
    else if (fs.existsSync("src/content")) inputs = ["src/content"];
    else {
      console.error("audit-articles: no paths given and no default content found.");
      process.exitCode = 2;
      return;
    }
  }

  const files = collectFiles(inputs);
  const articles = [];
  for (const f of files) {
    try {
      if (/\.json$/i.test(f)) {
        articles.push(...loadSeedEntries(f, flags.slug));
      } else if (/\.(md|mdx)$/i.test(f)) {
        const a = loadMarkdownFile(f);
        if (flags.slug && !f.includes(flags.slug)) continue;
        articles.push(a);
      }
    } catch (error) {
      console.error(`audit-articles: failed to parse ${f}: ${error.message}`);
      process.exitCode = 2;
      return;
    }
  }

  if (articles.length === 0) {
    console.error("audit-articles: no articles found to audit.");
    process.exitCode = 2;
    return;
  }

  const results = articles.map((a) => runArticle(a));
  let totalFail = 0;
  let totalWarn = 0;
  for (const r of results) {
    totalFail += r.fail.length;
    totalWarn += r.warn.length;
    printResult(r, flags.json);
  }

  if (flags.json) {
    console.log(
      JSON.stringify(
        results.map((r) => ({
          label: r.label,
          listGroups: r.listGroups,
          fail: r.fail.map(([, code, msg]) => ({ code, message: msg })),
          warn: r.warn.map(([, code, msg]) => ({ code, message: msg })),
        })),
        null,
        2,
      ),
    );
  } else {
    console.log(
      `\nChecked ${results.length} article(s): ${totalFail} FAIL(s), ${totalWarn} WARN(s).`,
    );
  }

  if (totalFail > 0) process.exitCode = 1;
}

main();
