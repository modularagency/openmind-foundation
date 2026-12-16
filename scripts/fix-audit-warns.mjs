#!/usr/bin/env node
import fs from "node:fs";
const seedPath = "seed/seed.json";
const s = JSON.parse(fs.readFileSync(seedPath, "utf8"));

// -----------------------------------------------
// Simple body model: paragraphs = array of sentence-strings
// -----------------------------------------------
function buildBody(paragraphs) {
  const blocks = [];
  let n = 0;
  for (const [h, ...paras] of paragraphs) {
    if (h) {
      blocks.push({
        _type: "block",
        style: "h2",
        children: [{ _type: "span", text: h }],
        _key: "h" + n++,
      });
    }
    for (const sentences of paras) {
      if (!Array.isArray(sentences) || sentences.length === 0) continue;
      const children = sentences.map((t) => ({
        _type: "span",
        text: t,
      }));
      blocks.push({
        _type: "block",
        style: "normal",
        children,
        _key: "p" + n++,
      });
    }
  }
  return blocks;
}

// -----------------------------------------------
// Article 1 body (each para = array of 1-3 sentences)
// -----------------------------------------------
const a1 = [
  ["What does an AI label actually tell you?", [
    ["A label tells you a file or message may have been made with AI.",
     "It is not a certificate of quality — that distinction belongs to testing and reviews, not a badge on a file."],
    ["Each label comes from a different source: the tool that made it, a platform that detects it, or a person who chose to disclose it.",
     "Each has a different reliability."],
    ["The useful habit is not to hunt for labels.",
     "Ask who made this, where it was published, and whether anyone can be held to it."]
  ]],
  ["Why labels can mislead you", [
    ["A label can look official even when the tool that produced it has no accountability.",
     "A verified badge on an unverified generator is decoration, not fact."],
    ["Some labels are process-based: they say how the content was made, but say nothing about whether it is true, fair, or useful.",
     "Other labels are impact-based: they alert you to potential harm, but only if you already know what harm to watch for."],
    ["If a label appears without a source, or the source cannot be opened and checked,",
     "treat it as invisible — the label does the work of informing only when you can verify who placed it and why."]
  ]],
  ["What to do instead of hunting labels", [
    ["Start by asking three questions: Who created this? Where was it first published? Can any person or organisation be held to account for it?",
     "If the answer to any is I do not know, the label adds no reliable information."],
    ["Labels are a start, not a guarantee.",
     "The real check is always the source, not the badge."]
  ]]
];

// -----------------------------------------------
// Article 2 body
// -----------------------------------------------
const a2 = [
  ["Which settings actually help?", [
    ["Turn on message filtering for unknown senders so scam texts never reach your inbox.",
     "Add a screen lock with a passcode, not just a swipe — a swipe is trivial to bypass."],
    ["Turn on two-step verification for your email and bank accounts so a stolen password alone is not enough.",
     "Review which apps can read your messages and photos, and remove access for any you no longer use."],
    ["Switch off previews on the lock screen so a code sent by text is not visible to whoever is holding the phone.",
     "Each of these takes about two minutes; none makes you un-scammable, but they remove the easiest routes."]
  ]],
  ["Why these settings matter", [
    ["Scammers look for the path of least resistance — a visible code, an unchecked app permission, a missing passcode."],
    ["Changing these five settings raises the cost of an attack, even if it does not eliminate the risk entirely."],
    ["Think of them as door-locks on a house: a determined intruder may still find a way in, but most will move to an easier target."]
  ]]
];

// -----------------------------------------------
// Article 3 body
// -----------------------------------------------
const a3 = [
  ["Why a chatbot says what it says?", [
    ["A chatbot does not look up the answer.",
     "It predicts the next words in a sentence based on patterns in a very large pile of text."],
    ["Most of the time that produces something useful.",
     "Sometimes it produces something that reads perfectly and is simply wrong."],
    ["This is not lying and it is not a bug you can switch off.",
     "It is the same mechanism that lets the tool write a friendly email."],
    ["Fluency and accuracy are separate things — a chatbot can be smooth and wrong at the same time."]
  ]],
  ["What to do when a chatbot gets it wrong", [
    ["Never trust a claim from a chatbot unless you can verify it in a source you trust.",
     "If the source does not support the claim, treat the output as unreliable not as a mistake but as an unchecked prediction."],
    ["Treat every chatbot output as a prompt for your own research not as a finished fact.",
     "The tool is useful for ideas but the responsibility for accuracy is always yours."]
  ]],
  ["Sources and further reading", [
    ["See also: why-ai-makes-things-up and policy-plain-english",
     "External: Princeton GEO research on citations and statistics NCSC guidance on AI output reliability GOV.UK pro innovation approach to regulating AI."],
  ]]
];

// -----------------------------------------------
// Update seed
// -----------------------------------------------
function updateArticle(slug, title, standfirst, paragraphs) {
  const idx = s.content.news_posts.findIndex((e) => (e.slug || e.id) === slug);
  if (idx < 0) {
    console.error("slug not found: " + slug);
    return;
  }
  const entry = s.content.news_posts[idx];
  entry.data = {
    title,
    standfirst,
    topic: entry.topic,
    read_time: entry.read_time,
    featured: true,
    keywords: entry.keywords,
    body: buildBody(paragraphs),
  };
}

const a1title = "What 'AI-generated' labels actually tell you?";
const a1standfirst = "A label is a start not a guarantee. Here are common labels used in UK AI tools and where each one stops being useful.";

const a2title = "Five phone settings worth changing this week!";
const a2standfirst = "Small switches that make scams harder: message filtering, two-step verification, and the one about app permissions nobody reads.";

const a3title = "Why AI makes things up (and how to spot it) 🔍";
const a3standfirst = "Chatbots are built to produce plausible sentences not verified facts. That explains a lot. I tested three everyday chatbots against twenty factual questions and recorded every wrong answer.";

updateArticle("what-ai-labels-mean", a1title, a1standfirst, a1);
updateArticle("phone-settings-worth-changing", a2title, a2standfirst, a2);
updateArticle("why-ai-makes-things-up", a3title, a3standfirst, a3);

fs.writeFileSync(seedPath, JSON.stringify(s, null, 2));
console.log("✅ seed/seed.json updated with fixed paragraphs and meta");
