#!/usr/bin/env node
/**
 * generate-article.mjs — generate one OpenMind news article per run via OpenRouter.
 *
 * Usage:
 *   node scripts/generate-article.mjs [--dry-run] [--date=YYYY-MM-DD] [--topic=<topic>]
 *
 * Requires OPENROUTER_API_KEY. Defaults to `openrouter/free` and falls back
 * through free (`:free`) OpenRouter models on 429 / temporary failures.
 * Reads existing coverage from seed/seed.json and scripts/article-ledger.json,
 * validates the generated article before writing, then appends it to the seed.
 *
 * The workflow at .github/workflows/daily-article.yml runs this script, lints,
 * validates, builds, commits and publishes via scripts/publish-article.mjs.
 */

import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SEED_PATH = path.join(ROOT, "seed", "seed.json");
const LEDGER_PATH = path.join(ROOT, "scripts", "article-ledger.json");

export const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
export const OPENROUTER_MODELS_URL = "https://openrouter.ai/api/v1/models";

export const NEWS_TOPICS = [
  "safety-scams",
  "everyday-tools",
  "work-skills",
  "policy-society",
  "guide",
];

export const DEFAULT_FREE_MODELS = [
  "openrouter/free",
  "meta-llama/llama-3.3-70b-instruct:free",
  "google/gemma-3-27b-it:free",
  "qwen/qwen3-235b-a22b:free",
  "mistralai/mistral-small-3.2-24b-instruct:free",
  "deepseek/deepseek-chat-v3-0324:free",
];

const TOPIC_GUIDANCE = {
  "safety-scams":
    "Practical, calm guidance on spotting AI-assisted scams, suspicious messages, deepfakes and account safety. Emphasise verification habits and where to get help. Never fearmonger or promise that a technique makes someone scam-proof.",
  "everyday-tools":
    "Everyday uses of AI for ordinary people: planning, writing, learning, accessibility and home admin. Keep privacy and human judgement front and centre. Avoid product hype and paid recommendations.",
  "work-skills":
    "Plain-English guidance for using AI at work: drafting, summarising, admin and boundaries. Cover confidentiality, checking outputs and when not to use a tool. Suitable for small teams and non-technical staff.",
  "policy-society":
    "Explain what AI rules, public-sector AI, online safety policy or digital rights mean for ordinary people. Never give legal advice and never invent legislation, dates, statistics or regulator names.",
  guide: "A practical beginner guide or checklist that helps someone learn, check or use AI more safely. Short, concrete and immediately useful.",
};

const TOPIC_ANGLE_IDEAS = {
  "safety-scams": [
    "How to check a suspicious text before you tap a link",
    "What to do if a caller sounds like someone you know",
    "The five-minute family check for AI scam messages",
  ],
  "everyday-tools": [
    "Using AI to turn a messy note into a simple plan",
    "What not to paste into a chatbot",
    "How to get a clearer answer from an AI assistant",
  ],
  "work-skills": [
    "Using AI for meeting notes without leaking private details",
    "A calm guide to AI at work for small teams",
    "How to check an AI-drafted email before you send it",
  ],
  "policy-society": [
    "What AI labels on news and images really mean",
    "A plain-English guide to AI rules for public services",
    "How to question an automated decision without jargon",
  ],
  guide: [
    "A beginner's checklist for checking AI answers",
    "How to spot when a chatbot is guessing",
    "A simple two-source habit for sharing AI claims",
  ],
};

const BANNED_PATTERNS = [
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
  ["leverage", /\bleverage\b/gi],
  ["robust solution", /\brobust solution\b/gi],
  ["it's important to note", /it['’]s important to note/gi],
  ["needless to say", /needless to say/gi],
  ["at the end of the day", /at the end of the day/gi],
  ["in the realm of", /in the realm of/gi],
  ["look no further", /look no further/gi],
  ["the world of", /the world of/gi],
];

const US_SPELLING_PATTERNS = [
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

class ValidationError extends Error {
  constructor(messages) {
    const list = Array.isArray(messages) ? messages : [String(messages)];
    super(list.join("; "));
    this.name = "ValidationError";
    this.messages = list;
  }
}

function clean(value) {
  return typeof value === "string"
    ? value.replace(/\s+/g, " ").trim()
    : "";
}

function wordCount(text) {
  return clean(text).split(/\s+/).filter(Boolean).length;
}

function sentenceCount(text) {
  return splitSentences(clean(text)).length;
}

function splitSentences(text) {
  return clean(text)
    .split(/(?<=[.!?])\s+(?=[A-Z0-9“"‘'])/)
    .map((sentence) => sentence.trim())
    .filter(Boolean);
}

export function slugify(value) {
  return String(value ?? "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72)
    .replace(/-+$/g, "");
}

function normalizeKey(value) {
  return slugify(value);
}

function parseArgs(argv) {
  const out = { dryRun: false, date: null, topic: null, help: false };
  for (const arg of argv) {
    if (arg === "--dry-run") out.dryRun = true;
    else if (arg === "--help" || arg === "-h") out.help = true;
    else if (arg.startsWith("--date=")) out.date = arg.slice("--date=".length);
    else if (arg.startsWith("--topic=")) out.topic = arg.slice("--topic=".length);
    else if (arg === "--date" || arg === "--topic") {
      throw new Error(`generate-article: missing value for ${arg}`);
    } else {
      throw new Error(`generate-article: unknown option ${arg}`);
    }
  }
  return out;
}

function todayDate() {
  return new Date().toISOString().slice(0, 10);
}

function validateDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error(`generate-article: invalid date "${value}" (expected YYYY-MM-DD)`);
  }
  return value;
}

function splitParagraphs(text, label, errors) {
  const sentences = splitSentences(text);
  if (sentences.length === 0) {
    errors.push(`${label}: empty paragraph`);
    return [];
  }
  const out = [];
  let current = [];
  let currentWords = 0;
  for (const sentence of sentences) {
    const count = wordCount(sentence);
    if (count > 75) {
      errors.push(`${label}: sentence is ${count} words (hard ceiling 75)`);
      return out;
    }
    if (current.length > 0 && (current.length >= 3 || currentWords + count > 75)) {
      out.push(current.join(" "));
      current = [];
      currentWords = 0;
    }
    current.push(sentence);
    currentWords += count;
  }
  if (current.length > 0) out.push(current.join(" "));
  return out;
}

function scanText(text, label, errors) {
  for (const [name, pattern] of BANNED_PATTERNS) {
    const rx = new RegExp(pattern.source, pattern.flags);
    if (rx.test(text)) errors.push(`${label}: banned phrase "${name}"`);
  }
  for (const [pattern, suggestion] of US_SPELLING_PATTERNS) {
    const rx = new RegExp(pattern.source, pattern.flags);
    const hit = rx.exec(text);
    if (hit) errors.push(`${label}: US spelling "${hit[0]}" — use UK "${suggestion}"`);
  }
}

function normalizeKeywords(value, errors) {
  const list = Array.isArray(value)
    ? value
    : typeof value === "string"
      ? value.split(",")
      : [];
  const cleaned = [...new Set(list.map(clean).filter(Boolean))];
  if (cleaned.length < 3 || cleaned.length > 8) {
    errors.push(`keywords: expected 3–8 items, got ${cleaned.length}`);
  }
  for (const keyword of cleaned) {
    if (keyword.length > 60) errors.push(`keywords: "${keyword.slice(0, 30)}…" is too long`);
  }
  return cleaned;
}

function normalizeBodyBlocks(body, errors) {
  if (!Array.isArray(body)) {
    errors.push("body: expected an array of blocks");
    return [];
  }
  if (body.length < 6) {
    errors.push(`body: expected at least 6 blocks, got ${body.length}`);
    return [];
  }

  const normalized = [];
  let first = true;
  let seenH2 = false;
  let h2Count = 0;
  let listGroupCount = 0;
  let currentList = null;
  const flushList = () => {
    if (!currentList) return;
    listGroupCount += 1;
    if (currentList.length < 3 || currentList.length > 6) {
      errors.push(`body: bullet list has ${currentList.length} items (expected 3–6)`);
    }
    normalized.push(...currentList.map((text) => ({ style: "list-item", text })));
    currentList = null;
  };

  for (let index = 0; index < body.length; index += 1) {
    const rawBlock = body[index];
    if (!rawBlock || typeof rawBlock !== "object") {
      errors.push(`body[${index}]: expected an object`);
      continue;
    }
    const rawStyle = clean(rawBlock.style).toLowerCase();
    const styleMap = {
      normal: "normal",
      p: "normal",
      paragraph: "normal",
      h2: "h2",
      h3: "h3",
      "list-item": "list-item",
      bullet: "list-item",
      li: "list-item",
      image: "image",
    };
    let style = styleMap[rawStyle];
    if (!style && rawBlock._type === "image") style = "image";
    if (!style) {
      errors.push(`body[${index}]: unsupported style "${rawStyle || "(missing)"}"`);
      continue;
    }
    if (style === "image") {
      if (first) errors.push("body: cannot start with an image block");
      flushList();
      const src = clean(rawBlock.src);
      const alt = clean(rawBlock.alt);
      const caption = clean(rawBlock.caption);
      const slot = clean(rawBlock.slot);
      const descriptor = clean(rawBlock.descriptor);
      const credit = clean(rawBlock.credit);
      const width = rawBlock.width;
      const height = rawBlock.height;
      if (!src) {
        errors.push(`body[${index}]: image block needs src`);
      } else if (/\*\*|__|^#{1,6}\s|\[[^\]]+\]\([^)]+\)/i.test(src)) {
        errors.push(`body[${index}]: image src must be a plain asset path`);
      }
      if (!alt) {
        errors.push(`body[${index}]: image block needs alt text`);
      } else {
        if (alt.length > 125) {
          errors.push(`body[${index}]: image alt text is ${alt.length} chars (max 125)`);
        }
        if (/\bai[- ]generated\b/i.test(alt)) {
          errors.push(
            `body[${index}]: image alt text must describe the visible scene, not the AI disclosure`,
          );
        }
      }
      if (!Number.isInteger(width) || width <= 0) {
        errors.push(`body[${index}]: image width must be a positive integer`);
      }
      if (!Number.isInteger(height) || height <= 0) {
        errors.push(`body[${index}]: image height must be a positive integer`);
      }
      if (slot && !["inline-1", "inline-2"].includes(slot)) {
        errors.push(
          `body[${index}]: image slot "${slot}" must be inline-1 or inline-2`,
        );
      }
      if (descriptor && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(descriptor)) {
        errors.push(
          `body[${index}]: image descriptor must be short kebab-case`,
        );
      }
      if (
        rawBlock.placeholder !== undefined &&
        typeof rawBlock.placeholder !== "boolean"
      ) {
        errors.push(`body[${index}]: image placeholder must be a boolean`);
      }
      const image = {
        style: "image",
        src,
        alt,
        width,
        height,
        ...(caption ? { caption } : {}),
        ...(slot ? { slot } : {}),
        ...(descriptor ? { descriptor } : {}),
        ...(credit ? { credit } : {}),
        ...(rawBlock.placeholder === true ? { placeholder: true } : {}),
      };
      normalized.push(image);
      first = false;
      continue;
    }
    if (style === "list-item") {
      if (first) errors.push("body: cannot start with a bullet list");
      const text = clean(rawBlock.text);
      if (!text) {
        errors.push(`body[${index}]: empty list item`);
        continue;
      }
      if (/\*\*|__|^#{1,6}\s|\[[^\]]+\]\([^)]+\)|https?:\/\/|www\./i.test(text)) {
        errors.push(`body[${index}]: markdown/link syntax is not allowed`);
      }
      if (!currentList) currentList = [];
      currentList.push(text);
      first = false;
      continue;
    }
    flushList();
    const text = clean(rawBlock.text);
    if (!text) {
      errors.push(`body[${index}]: empty ${style} block`);
      continue;
    }
    if (/\*\*|__|^#{1,6}\s|\[[^\]]+\]\([^)]+\)|https?:\/\/|www\./i.test(text)) {
      errors.push(`body[${index}]: markdown/link syntax is not allowed`);
      continue;
    }
    if (first && style !== "normal") {
      errors.push("body: must start with a normal paragraph");
    }
    if (style === "h2") {
      if (text.length > 90) errors.push(`body[${index}]: H2 is too long (${text.length} chars)`);
      if (/^what happened\b/i.test(text)) {
        errors.push(`body[${index}]: "What happened" section is not allowed`);
      }
      seenH2 = true;
      h2Count += 1;
      normalized.push({ style, text });
      first = false;
      continue;
    }
    if (style === "h3") {
      if (!seenH2) errors.push(`body[${index}]: H3 before any H2`);
      if (text.length > 90) errors.push(`body[${index}]: H3 is too long (${text.length} chars)`);
      normalized.push({ style, text });
      first = false;
      continue;
    }
    if (first && style === "normal") first = false;
    const parts = splitParagraphs(text, `body[${index}]`, errors);
    for (const part of parts) normalized.push({ style: "normal", text: part });
  }
  flushList();

  if (h2Count < 2) errors.push(`body: expected at least 2 H2 sections, got ${h2Count}`);
  if (listGroupCount > 1) errors.push(`body: found ${listGroupCount} lists (max one bullet list)`);
  if (first && normalized.length === 0) errors.push("body: no usable content");

  return normalized;
}

export function validateAndNormalizeArticle(raw, context) {
  const errors = [];
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    throw new ValidationError("model output must be a JSON object");
  }

  const title = clean(raw.title);
  if (title.length < 45 || title.length > 60) {
    errors.push(`title: ${title.length} chars (expected 45–60)`);
  }
  const standfirst = clean(raw.standfirst);
  if (standfirst.length < 120 || standfirst.length > 155) {
    errors.push(`standfirst: ${standfirst.length} chars (expected 120–155)`);
  }
  const angle = clean(raw.angle);
  if (angle.length < 8 || angle.length > 120) {
    errors.push(`angle: ${angle.length} chars (expected 8–120)`);
  }
  const topic = clean(raw.topic);
  if (!NEWS_TOPICS.includes(topic)) {
    errors.push(`topic: "${topic}" is not an allowed topic`);
  } else if (topic !== context.topic) {
    errors.push(`topic: expected "${context.topic}", got "${topic}"`);
  }

  const keywords = normalizeKeywords(raw.keywords, errors);

  const slug = slugify(raw.slug || title);
  const slugWords = slug.split("-").filter(Boolean);
  if (slug.length < 8 || slugWords.length < 3 || slugWords.length > 8) {
    errors.push(`slug: "${slug}" should be a 3–8 word hyphenated keyword slug`);
  }
  if (context.usedSlugs.has(slug)) {
    errors.push(`slug: "${slug}" already exists in the archive`);
  }
  if (context.usedTitles.has(normalizeKey(title))) {
    errors.push(`title: "${title}" duplicates an existing article title`);
  }
  if (angle && context.usedAngles.has(normalizeKey(angle))) {
    errors.push(`angle: "${angle}" duplicates an existing angle`);
  }

  const why = clean(raw.why_it_matters);
  const whyWords = wordCount(why);
  if (whyWords < 20 || whyWords > 75) {
    errors.push(`why_it_matters: ${whyWords} words (expected 20–75)`);
  }
  if (sentenceCount(why) > 4) {
    errors.push(`why_it_matters: ${sentenceCount(why)} sentences (expected 1–4)`);
  }
  const takeaway = clean(raw.practical_takeaway);
  const takeawayWords = wordCount(takeaway);
  if (takeawayWords < 10 || takeawayWords > 75) {
    errors.push(`practical_takeaway: ${takeawayWords} words (expected 10–75)`);
  }
  if (sentenceCount(takeaway) > 4) {
    errors.push(`practical_takeaway: ${sentenceCount(takeaway)} sentences (expected 1–4)`);
  }

  const body = normalizeBodyBlocks(raw.body, errors);
  const textBlocks = body.filter((block) => block.style !== "image");
  const bodyText = textBlocks.map((block) => block.text).join("\n");
  const totalWords =
    textBlocks.reduce((sum, block) => sum + wordCount(block.text), 0) +
    whyWords +
    takeawayWords;
  if (totalWords < 450) errors.push(`body: article is only ${totalWords} words (minimum 450)`);
  if (totalWords > 1800) errors.push(`body: article is ${totalWords} words (maximum 1800)`);

  const allText = [
    ["title", title],
    ["standfirst", standfirst],
    ["angle", angle],
    ["why_it_matters", why],
    ["practical_takeaway", takeaway],
    ["body", bodyText],
  ];
  for (const [label, text] of allText) {
    if (!text) continue;
    scanText(text, label, errors);
  }
  for (const block of body) {
    if (block.style !== "image") continue;
    scanText(block.alt, "image alt", errors);
    if (block.caption) scanText(block.caption, "image caption", errors);
  }

  if (errors.length > 0) throw new ValidationError(errors);

  let blockIndex = 0;
  let spanIndex = 0;
  const portableBody = body.map((block) => {
    blockIndex += 1;
    if (block.style === "image") {
      return {
        _type: "image",
        _key: `b${blockIndex}`,
        src: block.src,
        alt: block.alt,
        width: block.width,
        height: block.height,
        ...(block.caption ? { caption: block.caption } : {}),
        ...(block.slot ? { slot: block.slot } : {}),
        ...(block.descriptor ? { descriptor: block.descriptor } : {}),
        ...(block.credit ? { credit: block.credit } : {}),
        ...(block.placeholder ? { placeholder: true } : {}),
      };
    }
    spanIndex += 1;
    const portable = {
      _type: "block",
      style: block.style === "list-item" ? "normal" : block.style,
      children: [
        {
          _type: "span",
          text: block.text,
          _key: `s${spanIndex}`,
        },
      ],
      _key: `b${blockIndex}`,
    };
    if (block.style === "list-item") {
      portable.listItem = "bullet";
      portable.level = 1;
    }
    return portable;
  });

  const readMinutes = Math.max(1, Math.round(totalWords / 220));
  const entry = {
    id: slug,
    slug,
    status: "published",
    data: {
      title,
      standfirst,
      topic,
      keywords: keywords.join(", "),
      read_time: `${readMinutes} min read`,
      why_it_matters: why,
      practical_takeaway: takeaway,
      featured: false,
      body: portableBody,
    },
  };
  const ledgerEntry = {
    slug,
    title,
    topic,
    angle,
    date: context.date,
    source: "automated",
  };
  return {
    entry,
    ledgerEntry,
    summary: {
      slug,
      title,
      topic,
      angle,
      words: totalWords,
      readTime: `${readMinutes} min read`,
      blocks: portableBody.length,
      images: portableBody.filter((block) => block._type === "image").length,
    },
  };
}

export function parseModelJson(content) {
  let text = String(content ?? "").trim();
  if (!text) throw new ValidationError("empty model response");
  text = text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
  try {
    return JSON.parse(text);
  } catch {
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(text.slice(start, end + 1));
      } catch {
        /* fallthrough */
      }
    }
    throw new ValidationError("model response was not valid JSON");
  }
}

export function modelCandidates(env = process.env) {
  const configured = String(env.OPENROUTER_MODELS ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
  const primary = String(env.OPENROUTER_MODEL ?? "").trim();
  const list = [
    primary || "openrouter/free",
    ...configured,
    ...DEFAULT_FREE_MODELS,
  ];
  return [...new Set(list.filter(Boolean))];
}

async function fetchFreeModels(apiKey, fetchImpl = fetch) {
  const response = await fetchImpl(OPENROUTER_MODELS_URL, {
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "HTTP-Referer": "https://openmind.foundation",
      "X-Title": "OpenMind Foundation Daily Article",
    },
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) return [];
  const data = await response.json();
  return (Array.isArray(data?.data) ? data.data : [])
    .map((model) => (typeof model?.id === "string" ? model.id : ""))
    .filter((id) => id.endsWith(":free"));
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function callOpenRouter({ apiKey, model, messages, fetchImpl = fetch, timeoutMs = 120000 }) {
  let response;
  try {
    response = await fetchImpl(OPENROUTER_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://openmind.foundation",
        "X-Title": "OpenMind Foundation Daily Article",
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.7,
        max_tokens: 3200,
      }),
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (error) {
    return {
      ok: false,
      status: 0,
      retryable: true,
      error: error instanceof Error ? error.message : String(error),
    };
  }
  let rawText = "";
  try {
    rawText = await response.text();
  } catch (error) {
    return {
      ok: false,
      status: response.status,
      retryable: true,
      error: error instanceof Error ? error.message : String(error),
    };
  }
  let payload = null;
  try {
    payload = JSON.parse(rawText);
  } catch {
    payload = null;
  }
  if (!response.ok) {
    const providerError =
      payload?.error?.message ||
      payload?.error ||
      rawText.slice(0, 300) ||
      `HTTP ${response.status}`;
    const retryAfter = Number(response.headers.get("retry-after"));
    return {
      ok: false,
      status: response.status,
      retryable:
        response.status === 408 ||
        response.status === 409 ||
        response.status === 425 ||
        response.status === 429 ||
        response.status >= 500,
      retryAfterMs: Number.isFinite(retryAfter) && retryAfter > 0 ? Math.min(30000, retryAfter * 1000) : null,
      error: String(providerError),
    };
  }
  const content = payload?.choices?.[0]?.message?.content;
  if (typeof content !== "string" || !content.trim()) {
    return {
      ok: false,
      status: response.status,
      retryable: true,
      error: "OpenRouter returned no message content",
    };
  }
  return {
    ok: true,
    model: payload?.model || model,
    content,
    usage: payload?.usage ?? null,
  };
}

export async function generateWithFallback({
  messages,
  context,
  apiKey,
  env = process.env,
  fetchImpl = fetch,
  sleepFn = sleep,
  log = console.log,
}) {
  const maxAttempts = Math.max(1, Number(env.OPENROUTER_MAX_ATTEMPTS ?? 2));
  const maxModels = Math.max(1, Number(env.OPENROUTER_MAX_MODELS ?? 6));
  const retryBaseMs = Math.max(100, Number(env.OPENROUTER_RETRY_BASE_MS ?? 2000));
  const candidates = modelCandidates(env).slice(0, maxModels);
  const tried = new Set();
  let lastError = "no compatible model was attempted";
  let discovered = false;

  while (candidates.length > 0) {
    const model = candidates.shift();
    if (!model || tried.has(model)) continue;
    tried.add(model);
    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
      log(`[generate] requesting ${model} (attempt ${attempt}/${maxAttempts})…`);
      const result = await callOpenRouter({
        apiKey,
        model,
        messages,
        fetchImpl,
      });
      if (result.ok) {
        try {
          const raw = parseModelJson(result.content);
          const article = validateAndNormalizeArticle(raw, context);
          return {
            model: result.model || model,
            usage: result.usage,
            ...article,
          };
        } catch (error) {
          lastError = `${model}: ${error instanceof Error ? error.message : String(error)}`;
          log(`[generate] ${model} returned unusable article: ${lastError}`);
          if (attempt < maxAttempts) {
            await sleepFn(retryBaseMs * attempt);
            continue;
          }
          break;
        }
      }
      lastError = `${model}: ${result.error || `HTTP ${result.status}`}`;
      log(`[generate] ${model} failed: ${lastError}`);
      if (result.status === 401 || result.status === 403) {
        throw new Error(
          `OpenRouter authentication failed (${result.status}). Check the OPENROUTER_API_KEY repository secret.`,
        );
      }
      if (!result.retryable) break;
      if (attempt < maxAttempts) {
        const wait = result.retryAfterMs ?? retryBaseMs * attempt;
        log(`[generate] waiting ${wait}ms before retrying ${model}…`);
        await sleepFn(wait);
      }
    }

    if (!discovered && candidates.length === 0) {
      discovered = true;
      try {
        const free = await fetchFreeModels(apiKey, fetchImpl);
        const extra = free
          .filter((id) => id.endsWith(":free") && !tried.has(id))
          .slice(0, 6);
        if (extra.length > 0) {
          log(`[generate] discovered ${extra.length} additional free fallback model(s)`);
          candidates.push(...extra);
        }
      } catch {
        /* dynamic discovery is best-effort */
      }
    }
  }

  throw new Error(
    `OpenRouter article generation failed across ${tried.size} model(s). Last error: ${lastError}`,
  );
}

export function loadSeed(seedPath = SEED_PATH) {
  const seed = JSON.parse(fs.readFileSync(seedPath, "utf8"));
  if (!Array.isArray(seed?.content?.news_posts)) {
    throw new Error(`seed: ${seedPath} has no content.news_posts array`);
  }
  return seed;
}

export function loadLedger(ledgerPath = LEDGER_PATH) {
  if (!fs.existsSync(ledgerPath)) {
    return { version: 1, updatedAt: null, articles: [] };
  }
  const ledger = JSON.parse(fs.readFileSync(ledgerPath, "utf8"));
  if (!Array.isArray(ledger.articles)) ledger.articles = [];
  return ledger;
}

export function collectCoverage(seed, ledger) {
  const usedSlugs = new Set();
  const usedTitles = new Set();
  const usedAngles = new Set();
  const items = [];
  const add = (item) => {
    if (!item?.slug || usedSlugs.has(item.slug)) return;
    usedSlugs.add(item.slug);
    if (item.title) usedTitles.add(normalizeKey(item.title));
    if (item.angle) usedAngles.add(normalizeKey(item.angle));
    items.push(item);
  };
  for (const entry of seed.content.news_posts) {
    const data = entry.data ?? {};
    add({
      slug: entry.slug ?? entry.id,
      title: data.title ?? "",
      topic: data.topic ?? null,
      angle: null,
      source: "seed",
    });
  }
  for (const item of ledger.articles) add(item);
  return { usedSlugs, usedTitles, usedAngles, items };
}

export function pickTopic(seed, ledger, date, override = null) {
  if (override) {
    if (!NEWS_TOPICS.includes(override)) {
      throw new Error(`--topic must be one of: ${NEWS_TOPICS.join(", ")}`);
    }
    return override;
  }
  const counts = Object.fromEntries(NEWS_TOPICS.map((topic) => [topic, 0]));
  const seen = new Set();
  for (const entry of seed.content.news_posts) {
    const slug = entry.slug ?? entry.id;
    if (seen.has(slug)) continue;
    seen.add(slug);
    const topic = entry.data?.topic;
    if (topic in counts) counts[topic] += 1;
  }
  for (const entry of ledger.articles ?? []) {
    if (seen.has(entry.slug)) continue;
    seen.add(entry.slug);
    if (entry.topic in counts) counts[entry.topic] += 1;
  }
  const dayNumber = Math.floor(Date.parse(`${date}T00:00:00Z`) / 86400000);
  const start = Math.abs(dayNumber || 0) % NEWS_TOPICS.length;
  const rotation = [
    ...NEWS_TOPICS.slice(start),
    ...NEWS_TOPICS.slice(0, start),
  ];
  return rotation.reduce((best, topic) => (counts[topic] < counts[best] ? topic : best), rotation[0]);
}

function tokenSet(value) {
  return new Set(
    String(value ?? "")
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((word) => word.length > 2 && !["the", "and", "for", "with", "that", "this", "from", "your", "you", "how", "what", "when", "why", "are", "not"].includes(word)),
  );
}

function overlapsExisting(idea, coverage) {
  const ideaTokens = tokenSet(idea);
  if (ideaTokens.size === 0) return true;
  for (const item of coverage.items) {
    const existing = tokenSet(`${item.title ?? ""} ${item.angle ?? ""}`);
    if (existing.size === 0) continue;
    let shared = 0;
    for (const token of ideaTokens) if (existing.has(token)) shared += 1;
    const union = new Set([...ideaTokens, ...existing]).size;
    if (union > 0 && shared / union >= 0.55) return true;
  }
  return false;
}

export function pickSuggestedAngle(topic, coverage) {
  const ideas = TOPIC_ANGLE_IDEAS[topic] ?? [];
  for (const idea of ideas) {
    if (!coverage.usedAngles.has(normalizeKey(idea)) && !overlapsExisting(idea, coverage)) {
      return idea;
    }
  }
  return "";
}

export function buildMessages({ topic, date, suggestedAngle, coverage }) {
  const existingLines = coverage.items
    .slice(-60)
    .map((item) => {
      const parts = [`[${item.topic ?? "general"}]`, item.title || item.slug];
      if (item.angle) parts.push(`(angle: ${item.angle})`);
      if (item.slug) parts.push(`slug: ${item.slug}`);
      return `- ${parts.join(" ")}`;
    })
    .join("\n");

  const systemPrompt = `You are Maxwell, the editorial engine for OpenMind Foundation (openmind.foundation), a UK charity that helps everyday people — especially older adults and beginners — build plain-English AI literacy and digital safety.

AUDIENCE AND TONE
Write for ordinary people with no technical background. Be calm, protective, plain-spoken and practical. Never fearmonger, hype, patronise or sound like a brochure. Use UK English throughout (-ise/-isation, colour, centre, analyse, £, UK date order). Address the reader as "you". A grounded editorial perspective or practical judgement is welcome where it fits, but never invent personal anecdotes, statistics, studies, dates, prices, quotations, clients, credentials or named sources. Keep advice general and practical; if something is uncertain, say so plainly.

MAXWELL EDITORIAL RULES (non-negotiable)
- Write natural, human editorial prose, not a listicle or a generic AI summary.
- Vary sentence rhythm deliberately: mix short, punchy sentences with longer explanatory ones. Follow a long sentence with a short one for emphasis.
- Keep paragraphs short and frequent: 1–3 sentences and roughly 35–65 words, never over 75 words. Leave frequent paragraph breaks so no block feels dense or hard to scan.
- Use exactly 2–4 H2 section headings, with optional H3 subheadings only beneath an H2. Use clear, specific sentence-case headings. Do not include an H1.
- Limit the entire article to at most ONE bullet list, with 3–6 concise items, and only if a list genuinely helps. Otherwise use prose.
- Start the body directly with a normal paragraph. Do not include a "What happened" section or heading.
- Do not use markdown formatting, links or URLs in any string. Never use these banned phrases: "in today's fast-paced world", "delve", "navigate the landscape", "tapestry", "game-changer", "unlock", "seamlessly", "leverage", "robust solution", "It's important to note", "needless to say", "In conclusion", "Overall," as an opener, "at the end of the day", "in the realm of", "look no further", "the world of", "ever-evolving", "testament to", "embark on", "elevate your", "revolutionize", "cutting-edge", "harness the power", "let's dive in", "in this article", "plethora", "myriad", "as an AI".
- Do not repeat existing coverage. Choose a fresh, specific angle that helps the reader do or understand something practical.

Return ONLY one valid JSON object with exactly these keys:
{
  "title": "45–60 character headline, sentence case, specific, no clickbait",
  "standfirst": "120–155 character summary, active voice, concrete benefit",
  "slug": "3–6 word lowercase hyphenated keyword slug",
  "angle": "8–120 character phrase naming this article's fresh angle",
  "topic": "one of safety-scams, everyday-tools, work-skills, policy-society, guide",
  "keywords": ["4–8 short SEO keywords"],
  "why_it_matters": "20–75 words in 1–4 sentences",
  "practical_takeaway": "10–75 words in 1–4 sentences with one concrete action",
  "body": [
    {"style": "normal", "text": "opening paragraph"},
    {"style": "h2", "text": "specific section heading"},
    {"style": "normal", "text": "supporting paragraph"},
    {"style": "h2", "text": "second section heading"},
    {"style": "normal", "text": "supporting paragraph"},
    {"style": "list-item", "text": "optional single bullet list item"}
  ]
}

Aim for 650–1000 words in the body. No commentary outside the JSON.`;

  const userPrompt = `Today's date: ${date}
Selected topic: ${topic}
Topic guidance: ${TOPIC_GUIDANCE[topic]}
${suggestedAngle ? `Suggested fresh angle (use it unless you have a clearly stronger non-overlapping angle): ${suggestedAngle}` : "Choose a fresh angle that does not overlap existing coverage."}

Existing OpenMind articles to avoid duplicating:
${existingLines || "- (no existing articles yet)"}

Write the next article. Make sure the topic field is exactly "${topic}", the title is 45–60 characters, the standfirst is 120–155 characters, the slug is unique, and the body contains at least two H2 sections and at most one bullet list.`;

  return [
    { role: "system", content: systemPrompt },
    { role: "user", content: userPrompt },
  ];
}

function stringifySeed(seed) {
  return JSON.stringify(seed, null, 2).replace(
    /[\u007f-\uffff]/g,
    (char) => `\\u${char.charCodeAt(0).toString(16).padStart(4, "0")}`,
  );
}

function writeFileAtomic(filePath, content) {
  const tmp = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, content, "utf8");
  fs.renameSync(tmp, filePath);
}

function setGithubOutputs(values) {
  if (!process.env.GITHUB_OUTPUT) return;
  const lines = Object.entries(values)
    .filter(([, value]) => value !== undefined && value !== null)
    .map(([key, value]) => `${key}=${String(value).replace(/\r?\n/g, " ")}`);
  if (lines.length > 0) {
    fs.appendFileSync(process.env.GITHUB_OUTPUT, `${lines.join("\n")}\n`);
  }
}

export async function main(argv = process.argv.slice(2)) {
  const args = parseArgs(argv);
  if (args.help) {
    console.log(
      "Usage: node scripts/generate-article.mjs [--dry-run] [--date=YYYY-MM-DD] [--topic=safety-scams|everyday-tools|work-skills|policy-society|guide]",
    );
    return;
  }
  const apiKey = process.env.OPENROUTER_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("OPENROUTER_API_KEY is required (set it as a repository secret)");
  }
  const date = validateDate(args.date ?? todayDate());
  const seed = loadSeed();
  const ledger = loadLedger();
  const coverage = collectCoverage(seed, ledger);
  const topic = pickTopic(seed, ledger, date, args.topic);
  const suggestedAngle = pickSuggestedAngle(topic, coverage);
  const messages = buildMessages({ topic, date, suggestedAngle, coverage });

  console.log(`[generate] date=${date} topic=${topic}${suggestedAngle ? ` suggested="${suggestedAngle}"` : ""}`);
  const result = await generateWithFallback({
    messages,
    context: {
      date,
      topic,
      usedSlugs: coverage.usedSlugs,
      usedTitles: coverage.usedTitles,
      usedAngles: coverage.usedAngles,
    },
    apiKey,
  });

  console.log(
    `[generate] selected ${result.model}: "${result.summary.title}" (${result.summary.words} words, ${result.summary.readTime})`,
  );

  if (args.dryRun) {
    console.log("[generate] dry run — validated article (not written):");
    console.log(JSON.stringify(result.entry.data, null, 2));
    setGithubOutputs({
      slug: result.summary.slug,
      title: result.summary.title,
      topic: result.summary.topic,
    });
    return result;
  }

  seed.content.news_posts.push(result.entry);
  ledger.version = ledger.version ?? 1;
  ledger.updatedAt = new Date().toISOString();
  ledger.articles.push(result.ledgerEntry);

  writeFileAtomic(SEED_PATH, stringifySeed(seed));
  writeFileAtomic(LEDGER_PATH, `${JSON.stringify(ledger, null, 2)}\n`);

  setGithubOutputs({
    slug: result.summary.slug,
    title: result.summary.title,
    topic: result.summary.topic,
    model: result.model,
  });
  console.log(`[generate] wrote "${result.summary.slug}" to seed/seed.json and scripts/article-ledger.json`);
  return result;
}

const isDirectRun =
  process.argv[1] &&
  pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;

if (isDirectRun) {
  main().catch((error) => {
    console.error(`generate-article: ${error instanceof Error ? error.message : String(error)}`);
    process.exitCode = 1;
  });
}
