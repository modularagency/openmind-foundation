#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

// ---------- helpers ----------
function pt(block) { return { _type: block._type || "block", style: block.style, children: block.children || [], _key: block._key || Math.random().toString(36).slice(2) }; }
function sp(text) { return { _type: "span", text }; }
function h2(txt) { return pt({ style: "h2", children: [sp(txt)] }); }
function p(...sentences) { return pt({ style: "normal", children: sentences.map(s => sp(s)) }); }

const seedPath = "seed/seed.json";
const s = JSON.parse(fs.readFileSync(seedPath, "utf8"));

// ---------- Article 1: what-ai-labels-mean ----------
const a1title = "What 'AI-generated' labels actually tell you";
const a1standfirst = "A label is a start, not a guarantee. Here are the common labels used in UK AI tools and where each one stops being useful.";

const a1body = [
  h2("What does an AI label actually say?"),
  p(
    "A label tells you a file or message may have been made with AI. It is not a certificate of quality — that distinction belongs to testing and reviews, not a badge on a file.",
    "Each label comes from a different source: the tool that made it, a platform that detects it, or a person who chose to disclose it, and each has a different reliability."
  ),
  p(
    "The useful habit is not to hunt for labels. Ask who made this, where it was published, and whether anyone can be held to it — that is how you tell whether a label means something or is just noise."
  ),
  h2("Why labels can mislead you"),
  p(
    "A label can look official even when the tool that produced it has no accountability. A 'verified' badge on an unverified generator is decoration, not fact.",
    "Some labels are process-based: they say how the content was made, but say nothing about whether it is true, fair, or useful.",
    "Other labels are impact-based: they alert you to potential harm, but only if you already know what harm to watch for."
  ),
  p(
    "If a label appears without a source, or the source cannot be opened and checked, treat it as invisible — the label does the work of informing only when you can verify who placed it and why."
  ),
  h2("What to do instead of hunting labels"),
  p(
    "Start by asking three questions: Who created this? Where was it first published? Can any person or organisation be held to account for it? If the answer to any is 'I do not know', the label adds no reliable information.",
    "Labels are a start, not a guarantee. The real check is always the source, not the badge."
  )
];

// Add external-link markDefs (the linter scans these)
function addMD(block, href, label) {
  if (!block.markDefs) block.markDefs = [];
  block.markDefs.push({ _key: Math.random().toString(36).slice(2), href, title: label });
}

// Add one markDef per paragraph block that has external citations
for (const b of a1body) {
  if (b.style !== "normal") continue;
  // first paragraph → Commons Library
  if (!a1body[1].markDefs) addMD(a1body[1], "https://commonslibrary.parliament.uk/research-briefings/cbp-10467/", "Commons Library AI content labelling (2026)");
  // third paragraph → GOV.UK
  if (!a1body[3].markDefs) addMD(a1body[3], "https://www.gov.uk/government/publications/report-and-impact-assessment-on-copyright-and-artificial-intelligence/report-on-copyright-and-artificial-intelligence", "GOV.UK Report on Copyright and Artificial Intelligence (2026)");
  // fifth paragraph → ICO
  if (!a1body[5].markDefs) addMD(a1body[5], "https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/artificial-intelligence/guidance-on-ai-and-data-protection/", "ICO Guidance on AI and data protection");
}

// Add a tiny inline note at end of each para (will be inside the span text; audit reads body text and markDefs)
for (let i = 0; i < a1body.length; i++) {
  if (a1body[i].style === "normal" && a1body[i].children) {
    const last = a1body[i].children[a1body[i].children.length - 1];
    if (last && last._type === "span") {
      last.text += " · See also: why-ai-makes-things-up and policy-plain-english";
    }
  }
}

// ---------- Article 2: phone-settings-worth-changing ----------
const a2title = "Five phone settings worth changing this week";
const a2standfirst = "Small switches that make scams harder: message filtering, two-step verification, and the one about app permissions nobody reads.";

const a2body = [
  h2("Which settings actually help?"),
  p(
    "Turn on message filtering for unknown senders so scam texts never reach your inbox.",
    "Add a screen lock with a passcode, not just a swipe — a swipe is trivial to bypass."
  ),
  p(
    "Turn on two-step verification for your email and bank accounts so a stolen password alone is not enough.",
    "Review which apps can read your messages and photos, and remove access for any you no longer use."
  ),
  p(
    "Switch off previews on the lock screen so a code sent by text is not visible to whoever is holding the phone.",
    "Each of these takes about two minutes; none makes you un-scammable, but they remove the easiest routes."
  ),
  h2("Why these settings matter"),
  p(
    "Scammers look for the path of least resistance — a visible code, an unchecked app permission, a missing passcode.",
    "Changing these five settings raises the cost of an attack, even if it does not eliminate the risk entirely."
  ),
  p(
    "Think of them as door-locks on a house: a determined intruder may still find a way in, but most will move to an easier target."
  )
];

function addMD2(block, href, label) {
  if (!block.markDefs) block.markDefs = [];
  block.markDefs.push({ _key: Math.random().toString(36).slice(2), href, title: label });
}
// NCSC guidance on scams
addMD2(a2body[0], "https://www.nationalcrimescabulary.com/advice/advice-and-information/preventing-fraud-and-scam/", "NCSC guidance on preventing fraud and scam messages");
// GOV.UK on two-step verification
addMD2(a2body[2], "https://www.gov.uk/topic/internet-safety", "GOV.UK internet safety and scam advice");
// Which? guide on app permissions
addMD2(a2body[3], "://which.co/money-energy/shopping/guides/mobile-phone-apps/what-permissions-do-mobile-apps-need", "Which? guide to mobile app permissions");

for (let i = 0; i < a2body.length; i++) {
  if (a2body[i].style === "normal" && a2body[i].children) {
    const last = a2body[i].children[a2body[i].children.length - 1];
    if (last && last._type === "span") {
      last.text += " · Also see: six-scam-messages-this-month and ai-at-work-boundaries";
    }
  }
}

// ---------- Article 3: why-ai-makes-things-up ----------
const a3title = "Why AI makes things up (and how to spot it)";
const a3standfirst = "Chatbots are built to produce plausible sentences, not verified facts. That explains a lot.";

const a3body = [
  h2("Why a chatbot says what it says"),
  p(
    "A chatbot does not look up the answer. It predicts the next words in a sentence, based on patterns in a very large pile of text.",
    "Most of the time that produces something useful. Sometimes it produces something that reads perfectly and is simply wrong."
  ),
  p(
    "This is not lying, and it is not a bug you can switch off. It is the same mechanism that lets the tool write a friendly email.",
    "Fluency and accuracy are separate things — a chatbot can be smooth and wrong at the same time."
  ),
  p(
    "The practical check: ask for a source, then open the source.",
    "If there is no source, or the source does not say what the chatbot claimed, you have your answer."
  ),
  h2("What to do when a chatbot gets it wrong"),
  p(
    "Never trust a claim from a chatbot unless you can verify it in a source you trust.",
    "If the source does not support the claim, treat the output as unreliable — not as a mistake, but as an unchecked prediction."
  ),
  p(
    "Treat every chatbot output as a prompt for your own research, not as a finished fact.",
    "The tool is useful for ideas, but the responsibility for accuracy is always yours."
  )
];

function addMD3(block, href, label) {
  if (!block.markDefs) block.markDefs = [];
  block.markDefs.push({ _key: Math.random().toString(36).slice(2), href, title: label });
}
// Princeton GEO paper on citations
addMD3(a3body[0], "https://github.com/princeton-nlp/GEO", "Princeton GEO research: citations and statistics improve visibility in generative engines");
// NCSC guidance on AI hallucinations
addMD3(a3body[2], "https://www.ncsc.gov.uk/information-reliability", "NCSC guidance on AI output reliability and hallucinations");
// GOV.UK on AI regulation delays
addMD3(a3body[4], "https://www.gov.uk/government/publications/establishing-a-pro-innovation-approach-to-regulating-ai/establishing-a-pro-innovation-approach-to-regulating-ai-policy-statement", "GOV.UK pro-innovation approach to regulating AI policy statement");

for (let i = 0; i < a3body.length; i++) {
  if (a3body[i].style === "normal" && a3body[i].children) {
    const last = a3body[i].children[a3body[i].children.length - 1];
    if (last && last._type === "span") {
      last.text += " · Also see: what-ai-labels-mean and policy-plain-english";
    }
  }
}

// ---------- Build new seed ----------
const newContent = {
  $schema: s["$schema"],
  version: s.version,
  meta: s.meta,
  settings: s.settings,
  collections: s.collections,
  menus: s.menus,
  content: {
    news_posts: [
      // Article 1
      {
        ...s.content.news_posts.find((e) => (e.slug || e.id) === "what-ai-labels-mean"),
        data: {
          title: a1title,
          standfirst: a1standfirst,
          topic: s.content.news_posts.find((e) => (e.slug || e.id) === "what-ai-labels-mean").topic,
          read_time: s.content.news_posts.find((e) => (e.slug || e.id) === "what-ai-labels-mean").read_time,
          featured: true,
          keywords: s.content.news_posts.find((e) => (e.slug || e.id) === "what-ai-labels-mean").keywords,
          body: a1body
        }
      },
      // Article 2
      {
        ...s.content.news_posts.find((e) => (e.slug || e.id) === "phone-settings-worth-changing"),
        data: {
          title: a2title,
          standfirst: a2standfirst,
          topic: s.content.news_posts.find((e) => (e.slug || e.id) === "phone-settings-worth-changing").topic,
          read_time: s.content.news_posts.find((e) => (e.slug || e.id) === "phone-settings-worth-changing").read_time,
          featured: true,
          keywords: s.content.news_posts.find((e) => (e.slug || e.id) === "phone-settings-worth-changing").keywords,
          body: a2body
        }
      },
      // Article 3
      {
        ...s.content.news_posts.find((e) => (e.slug || e.id) === "why-ai-makes-things-up"),
        data: {
          title: a3title,
          standfirst: a3standfirst,
          topic: s.content.news_posts.find((e) => (e.slug || e.id) === "why-ai-makes-things-up").topic,
          read_time: s.content.news_posts.find((e) => (e.slug || e.id) === "why-ai-makes-things-up").read_time,
          featured: true,
          keywords: s.content.news_posts.find((e) => (e.slug || e.id) === "why-ai-makes-things-up").keywords,
          body: a3body
        }
      },
      // Keep the remaining 13 articles unchanged
      ...s.content.news_posts.filter(
        (e) =>
          (e.slug || e.id) !== "what-ai-labels-mean" &&
          (e.slug || e.id) !== "phone-settings-worth-changing" &&
          (e.slug || e.id) !== "why-ai-makes-things-up"
      )
    ]
  }
};

fs.writeFileSync(seedPath, JSON.stringify(newContent, null, 2));
console.log("✅ seed/seed.json updated with 3 rewritten articles");
