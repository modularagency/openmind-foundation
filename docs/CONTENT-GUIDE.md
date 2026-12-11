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
6. Fill in **Learning outcomes**: three short sentences starting with a verb
   ("Describe…", "Try…", "Check…").
7. Add the **Syllabus** as one row per module: a module title and a sentence on
   what it covers.
8. Write the **Course content** in the editor. Use headings for sections, and
   keep paragraphs short.
9. Leave **Cover image** empty for now. Cards use a coloured tile with the
   course initials, and cover images are not switched on yet.
10. Optional: add a **Stripe payment link** and **Stripe checkout reference**.
    With a link, "Book a Session" goes straight to Stripe. Without one, it goes
    to `/book?course=<slug>` and the request form.
11. Tick **Feature on homepage** to put it first in the homepage row.
12. Press **Publish**.

The course appears at `/courses/<the-slug>` straight away.

---

## Add a tool to the directory

1. Go to **AI Tools → New AI Tool**.
2. **Name** and **What it does** are the card. Write the second one as if you
   were explaining it to a friend.
3. Choose a **Category**. It must be one of the six in the dropdown; that is
   what the filter buttons use.
4. Add the **Website** address (include `https://`).
5. Set **Pricing** and, if useful, a **Cost note** ("Free tier; paid plans add
   more use").
6. Add a **Safety note** — one sentence on what not to put into it. This is the
   most valuable field on the page.
7. Tick **Feature on homepage** only if it is one of the few tools you would
   recommend to a nervous beginner.
8. **Publish**.

Tools do not have their own page; they link out from the directory. That is
deliberate: we are not asking anyone to trust our copy of someone else's
product.

---

## Add a news post

1. Go to **News → New news post**.
2. **Title** and **Standfirst** (the line under the title).
3. Choose a **Topic** (Safety & Scams, Everyday Tools, Work & Skills, Policy &
   Society) and add a **Read time** ("3 min read").
4. Fill in **What happened** — two or three sentences on the facts.
5. Write the **Article** for the detail behind the summary.
6. Fill in **Why it matters in plain English** — what changes for a normal
   person.
7. Fill in **Practical takeaway** — one thing the reader can do today. This is
   the highlighted box at the end.
8. Tick **Feature on homepage** for the lead story at the top of `/news`.
9. **Publish**.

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
