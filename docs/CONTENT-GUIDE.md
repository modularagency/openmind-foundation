# Adding and updating content

This guide is for whoever runs the site. You do not need to touch any code.
Everything below happens in the admin panel at
**https://openmind.foundation/_emdash/admin/**

Sign in with the account created during setup. If you have lost access, see
"Getting back in" at the end.

---

## The three content types

| Menu item | What it holds | Where it appears |
| --- | --- | --- |
| **Courses** | Lessons and classes | `/courses` and the homepage |
| **AI Tools** | The tool directory | `/tools` and the homepage |
| **News** | Articles and explainers | `/news` and the homepage |

The homepage shows up to three **Courses** and **News** posts, featured items
first. Tools are listed in the directory. Publish something and it appears —
there is no separate "update the homepage" step.

---

## Add a course

1. Go to **Courses → New course**.
2. Fill in **Title** and **Summary**. The summary is what appears on the card,
   so keep it to one or two sentences.
3. Choose **Level** (beginner, getting confident, for teachers) and
   **Pathway** (everyday, work, community). These power the filters, so pick
   from the list rather than typing.
4. Add **Duration** ("4 short lessons"), **Format** (self-paced, online or in
   person) and **Number of lessons**.
5. Add **Session dates and notes** — one or two sentences, for example "Runs on
   request for groups. Dates are arranged by email."
6. Fill in **Who it is for / reassurance note** — one or two calm sentences
   starting with "For anyone who…". It appears under the summary.
7. Fill in **Learning outcomes**: three short sentences starting with a verb
   ("Describe…", "Try…", "Check…").
8. Add each **module or lesson** as one row in **Syllabus / modules**, with:
   a title, what it covers, the plain-English outcome, the read or watch guide,
   a safe try-it exercise, and a quick tip. The course page turns these into a
   lesson checklist that remembers each learner's ticks in their browser.
9. Set **Price label** ("Free", "Free to read", "Quote on request") and a
   **Pricing note** explaining what is free and what is quoted.
10. Optional: add the slug of the natural follow-on course in **Next course
    slug** (for example `ai-at-work`). The page then shows a "Next step" card.
11. Write the **Course content** in the editor. Use headings for sections, and
    keep paragraphs short.
12. Leave **Cover image** empty for now. Cards use a coloured tile with the
    course initials, and cover images are not switched on yet.
13. Optional: add a **Stripe payment link** and **Stripe checkout reference**.
    With a link, the CTA goes straight to Stripe. Without one, it opens the
    request form or the lesson checklist.
14. Tick **Feature on homepage** to put it first in the homepage row.
15. Press **Publish**.

To make a bundle, create a course as usual, tick **This is a bundle**, and list
the included courses as its modules. Leave the lesson detail fields empty; the
page renders them as a "What's included" list.

The course appears at `/courses/<the-slug>` straight away.

---

## Add a tool to the directory

The directory is a curated catalogue of around 240 tools. The source of truth
is `src/data/tools/`, one file per category. Edit the catalogue, then run
`npm run sync:tools` to rebuild the CMS seed from it. Keeping the seed
generated means the starter fallback and the admin list cannot drift apart.

1. Add the entry to the right file in `src/data/tools/` with every field: slug,
   name, official website, category, two or more tags, a one-sentence summary,
   pricing, privacy, best-for example, and an optional safety note.
2. Run `npm run sync:tools`, then `npm run seed:validate`.
3. The nine categories are Writing & everyday admin, Research & fact-checking,
   Images & design, Video, audio & voice, Meetings & notes, Coding &
   automation, Learning & accessibility, Privacy & local, and Scams & safety.
4. **Pricing** is Free, Free tier, Paid or Open source. **Privacy** is no
   sign-up needed, account required, or runs locally. Both power the chips and
   the quick filters, so keep them honest.
5. **Tags** drive the live search along with the name, summary and best-for
   example. Use the words an ordinary person would type.
6. Tick **Feature on homepage** only for the few tools you would recommend to a
   nervous beginner.

To change one entry in the admin panel after seeding, edit the published tool
there; the catalogue remains the baseline for fresh installs. Tools do not have
their own page; they link out from the directory.

---

## Titles, descriptions and search

Page headings and browser titles must be plain, literal nouns or short factual
phrases that state what the page is — for example "AI Glossary", "Scam
Checker", "Courses", "OpenMind™ News" or "About OpenMind Foundation". Do not
use taglines, puns, questions, exclamation marks or one-line marketing copy in
an H1. Carry any tagline in the lead paragraph or supporting body copy instead.
Every new route defaults to a literal title with no tagline in the H1.

The page's `<title>` and OpenGraph title must mirror its literal H1, and the meta
description should be a factual one-sentence summary of what the page contains.
Keep copy in UK English and do not add bold styling to headings, labels or UI
strings. The full canonical rules for editors and developers are in
[DESIGN_SYSTEM.md](../DESIGN_SYSTEM.md).

Every page passes its title and description to the shared layout, which appends
`— OpenMind™ Foundation`, keeps descriptions under 160 characters and keeps the
canonical and social tags in step. Course and news pages use the entry's title
and summary automatically, so a clear summary is also good search copy.

The SEO panel on a course or news entry can override the title, description,
image and canonical for that page. Leave it empty if the defaults read well.

Student and account views (`/learn`, lesson pages, checkout, booking, organiser
attendance and reporting) are deliberately marked `noindex, nofollow`, kept out
of `sitemap.xml` and disallowed in `robots.txt`. Do not add them back to the
sitemap.

Run `npm run seo:audit` before a launch or after changing page copy. It crawls
every public and private route and reports duplicate or missing tags.

---

## Add a news post

1. Go to **News → New news post**.
2. **Title** and **Standfirst** (the line under the title).
3. Choose a **Topic** (Safety & Scams, Everyday Tools, Work & Skills, Policy &
   Society) and add a **Read time** ("3 min read").
4. Write the **Article** for the detail behind the summary.
5. Fill in **Why it matters in plain English** — what changes for a normal
   person.
6. Fill in **Practical takeaway** — one thing the reader can do today. This is
   the highlighted box at the end.
7. Tick **Feature on homepage** for the lead story at the top of `/news`.
8. **Publish**.

---

## The community forum

The forum at `/forum` is read-only for now: four categories, seeded threads, and
a "posting is being switched on" note with a mailto link. There is no admin
screen for it yet. To add or change a thread, ask a developer (the content lives
in `src/data/forum.ts`).

---

## Images

Upload through the **Media Library** or the image field itself. Use a landscape
image around 1600×900 where possible, and always write **alt text** describing
what is in the picture (not "image of…").

Please do not upload photos of other people, especially children, without
permission.

---

## Publishing, drafts and scheduling

- **Save draft** keeps the entry private.
- **Publish** makes it live on the next page load.
- **Schedule** sets a future date; the site publishes it automatically.

You can edit a published entry at any time. Changes go live when you save.

---

## Undoing a mistake

Deleted an entry? It goes to the trash and an administrator can restore it.
Deleted a *field* or a *content type*? That is permanent and removes data —
ask a developer first.

---

## Getting back in

Sign-in uses a passkey or a magic link. Passkeys only work on the device and
address where they were created. If you are locked out, email
**hello@openmind.foundation** from the address on the account.

---

## When to ask for help

Ask before you:

- rename or delete a field, content type or category value;
- change the site address;
- add a plugin.

Everything else in this guide is safe to try.
