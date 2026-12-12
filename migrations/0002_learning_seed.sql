-- Seed: the flagship paid course. Idempotent, so it is safe to re-run and is
-- also executed once on first use by src/lib/learning/schema.ts.
-- Price is pence: 4900 = £49.00.

INSERT OR IGNORE INTO courses
	(id, slug, title, subtitle, description, price_gbp, currency, is_published, created_at)
VALUES (
	'crs_foundation_ai',
	'foundation-artificial-intelligence',
	'Foundation Artificial Intelligence',
	'A twelve-lesson starter, from what AI is to what to keep out of it.',
	'Foundation Artificial Intelligence is the full starter course for anyone who has been told they should understand AI and would like to do it without a sales pitch. Twelve short lessons take you from the plain-English basics to a working week with a chatbot: writing, admin, images and voice, and the safety habits that protect your details and your money. Each lesson is built around one idea, one example and one thing to try, so you can finish a lesson on a tea break and come back without losing your place.',
	4900,
	'gbp',
	1,
	'2026-12-12T09:00:00.000Z'
);

INSERT OR IGNORE INTO course_modules (id, course_id, title, summary, sort_order) VALUES
	('mod_fai_1', 'crs_foundation_ai', 'What AI actually is', 'The words, the machinery and the limits, in plain English.', 1),
	('mod_fai_2', 'crs_foundation_ai', 'Working with a chatbot', 'Prompts that get useful answers, and how to check them.', 2),
	('mod_fai_3', 'crs_foundation_ai', 'Work and everyday life', 'Writing, admin, images and voice, used with your own rules.', 3),
	('mod_fai_4', 'crs_foundation_ai', 'Safety, privacy and judgement', 'What to keep out of the chat, and how to spot a fake.', 4);

INSERT OR IGNORE INTO course_lessons
	(id, module_id, course_id, title, lesson_type, duration_minutes, content_markdown, sort_order, is_preview)
VALUES
	('les_fai_1_1', 'mod_fai_1', 'crs_foundation_ai', 'Where AI quietly lives in your week', 'reading', 7,
'## It is already around you

You have probably used AI today without calling it that. The search box that finishes your sentence, the photo app that groups faces, the spam filter that hides a dodgy email, the map that reroutes around traffic: all of them use statistical pattern matching of one kind or another.

That matters because the word "AI" is not a single thing. It is a label for a family of systems that find patterns in large amounts of data and use those patterns to guess what comes next.

## Why the label can be unhelpful

When a product says it is "powered by AI", it is telling you very little. It might be ranking search results, sorting photographs, transcribing a meeting or generating a paragraph of text. Those are very different jobs with very different risks.

## Try this

Pick one app you use every day and ask: what is it predicting for me? The answers are usually small and ordinary. That is the right size for this subject: small, ordinary tools that are useful and sometimes confidently wrong.

## The takeaway

AI is pattern-matching software, not a mind. Everything else in this course follows from that one sentence.', 1, 1),

	('les_fai_1_2', 'mod_fai_1', 'crs_foundation_ai', 'How a model learns, in one page', 'reading', 8,
'## Training is just a lot of examples

A language model is trained on an enormous amount of text: books, websites, forums, documentation. During training it sees a passage and practises predicting what comes next. It adjusts itself, millions of times, until its guesses get better. Nothing is memorised in the way you memorise a phone number. What forms is a shape: a statistical sense of how words usually fit together.

## Why it sounds so confident

Because the training rewards fluent, plausible text. A model that says "I am not sure, that depends on several things" is scored no better than one that invents a neat answer. Confidence is a writing style, not evidence.

## What that means for you

The model is useful when the answer can be checked quickly and cheaply, such as rewriting a paragraph or suggesting a structure for a letter. It is risky when the answer is hard to check, such as a medical dose, a legal date or a tax deadline.

## Try this

Ask a chatbot a question about your own street or your own workplace. It will often answer fluently and wrongly. That is a safe way to feel the gap between tone and truth.', 2, 1),

	('les_fai_1_3', 'mod_fai_1', 'crs_foundation_ai', 'What it cannot do', 'reading', 6,
'## Four limits worth remembering

It cannot know what is true. It can only produce text that looks like an answer.

It cannot remember your conversation once the session closes, unless the product stores it. Treat each new chat as a stranger.

It cannot see your screen, your inbox or your files unless you give it access. Access is always a decision you make.

It cannot take responsibility. If a sentence is wrong and you send it, it is your name on the email.

## The useful question

Before you use an answer, ask: who would notice if this were wrong? If the answer is "nobody until it matters", slow down. If the answer is "I would, in ten seconds", you are probably safe.

## The takeaway

Use AI for the first draft, not the final signature.', 3, 0),

	('les_fai_2_1', 'mod_fai_2', 'crs_foundation_ai', 'Your first useful prompt', 'practice', 10,
'## Task, context, shape

A prompt that works usually has three parts. Say what you want done. Give the context a helpful colleague would need. Say what the finished thing should look like.

For example: "Rewrite this paragraph for a parent newsletter. The audience is families with children at primary school. Keep it under eighty words and avoid jargon. Here is the paragraph: ..."

## Be specific about the audience

"Explain this" produces a generic answer. "Explain this to a 70-year-old who has never used a chatbot and is worried about being tricked" produces something you can actually use.

## Show, do not describe

If you have an example of the tone you want, paste it and say "match this voice". One example is worth a paragraph of adjectives.

## Try this

Take an email you wrote this week. Ask for a version that is half the length and keeps the same tone. Compare the two. Notice what the model kept and what it flattened.', 1, 0),

	('les_fai_2_2', 'mod_fai_2', 'crs_foundation_ai', 'Iterating without frustration', 'practice', 9,
'## Treat the first answer as a draft

Nobody expects the first draft from a colleague to be the final one. The same goes here. Ask for changes in plain language: shorter, warmer, more formal, fewer commas, three options.

## Ask for options, then choose

"Give me three versions: one friendly, one formal, one very short." Comparing options is faster than describing the perfect version from scratch.

## Ask it to explain itself

When an answer matters, ask "which parts of this are you least sure about?" It will often name the weak spot. That is the sentence to check yourself.

## Know when to stop

If you have gone three rounds and it is still not close, the tool is wrong for the job. Start again with a clearer example, or write it yourself. Stopping is a skill.

## Try this

Ask for a two-line message to a neighbour about a parcel. Then ask for it again in a warmer tone. Then once more in half the words. Keep the version that sounds like you.', 2, 0),

	('les_fai_2_3', 'mod_fai_2', 'crs_foundation_ai', 'Checking what it tells you', 'reading', 8,
'## Names, numbers and dates

These are the three places a model is most likely to be confidently wrong. A name spelled plausibly, a statistic with a decimal point, a date that fits the story: all can be invented. Check each one against a source you already trust.

## Ask for the source, then look at it

A good prompt ends with "list the sources you used". If the answer produces links, open them. If the links do not exist, treat the whole answer as a draft.

## The one-line test

Would you be comfortable if a colleague read this answer aloud in a meeting with your name attached? If not, it needs another pass.

## Try this

Ask for three facts about a local landmark, then check each one. You will usually find the shape right and a detail wrong. That is the habit worth building.

## The takeaway

Fluency is not accuracy. Verification is the part only you can do.', 3, 0),

	('les_fai_3_1', 'mod_fai_3', 'crs_foundation_ai', 'Writing and admin, without the bland', 'practice', 10,
'## Where it saves the most time

The dull middle of a task: turning rough notes into a tidy summary, turning a decision into an agenda, turning a complaint into a calm reply. These are tasks where the shape matters more than the wording.

## Keep your voice

Paste a paragraph you have written before and ask it to match that style. Then edit the result. The goal is a faster first draft, not a replacement for your judgement.

## Keep confidential material out

Client names, staff issues, unreleased figures and anything marked internal should not go into a public chatbot. Use initials, or describe the situation without the identifying detail.

## Try this

Take meeting notes and ask for three things: a five-line summary, the decisions made, and the actions with owners. Then check the owners are right.

## The takeaway

Let the tool do the tidying. Keep the thinking and the sending.', 1, 0),

	('les_fai_3_2', 'mod_fai_3', 'crs_foundation_ai', 'Images, audio and video', 'reading', 9,
'## What generators are good at

Illustration, background texture, a quick mock-up, a friendly image for a slide. They are fast and forgiving, and they remove the fear of the blank page.

## What they are not good at

Accuracy and consent. A generated image can put a real person in a situation that never happened. A cloned voice can say a sentence they never said. That is not a technical curiosity; it is the engine behind a growing share of scams.

## Three habits

Say when an image is generated, especially in public materials. Never generate a recognisable person without their permission. Keep original files and notes, so you can show how an image was made if asked.

## Try this

Generate an illustration for a poster, then ask yourself whether a reader could mistake it for a photograph of a real event. If yes, label it.

## The takeaway

Generated media is fine for ideas. It needs care the moment it looks like evidence.', 2, 0),

	('les_fai_3_3', 'mod_fai_3', 'crs_foundation_ai', 'Setting your own boundaries', 'practice', 8,
'## Write two lines

The most useful AI policy is short enough to remember. Try: "I use it for first drafts and tidying. I do not put client names, health details or money information into it."

Two lines beat a twelve-page policy nobody reads.

## Make it visible

Put the lines where you work: a note on the desk, a line in the team handbook, a pinned message in the group chat. Boundaries that stay in your head tend to slide.

## Revisit it

Once a month, ask whether anything has changed. A new tool at work, a new client, a new kind of scam: each one might need a new line.

## Try this

Write your two lines now. Send them to one person who will remember them.

## The takeaway

A boundary you can say out loud is a boundary you will keep.', 3, 0),

	('les_fai_4_1', 'mod_fai_4', 'crs_foundation_ai', 'What not to paste in', 'reading', 8,
'## The obvious list

Passwords and passcodes. Bank details and card numbers. Your address, date of birth or National Insurance number. Medical results. Photographs of documents. Anything about a child.

## The less obvious list

A colleague''s performance notes. A client''s unpublished plans. A supplier contract. A screenshot with an email address in the corner. The risk is not only the tool; it is where the text is stored and who can read it later.

## A workable rule

If you would not email it to a stranger, do not paste it into a chatbot. If you must describe the situation, remove the identifying detail first: "a client in their seventies" rather than a name and a postcode.

## Try this

Look at your last five chats and count how many contain a name you did not need to include. Most people are surprised.

## The takeaway

The safest data is the data you never sent.', 1, 0),

	('les_fai_4_2', 'mod_fai_4', 'crs_foundation_ai', 'Spotting scams and fakes', 'practice', 10,
'## The three signs

Urgency: act now, or the account closes, the parcel goes back, the fine doubles. A change of payment details, always by message and never by a call you placed. A request for secrecy, or for a code read out over the phone.

## Why AI makes it harder

Fluent writing used to be a warning sign. It is not any more. Cloned voices are short, cheap and convincing, especially on a bad line. The old advice still works: hang up and call back on a number you already have.

## The rule that catches most of them

No legitimate organisation minds you pausing. Scammers need you to move before you think. Pausing is the defence.

## Try this

Open the scam checker on this site and work through the four messages. Notice which one nearly caught you.

## The takeaway

Check the channel, not just the words.', 2, 0),

	('les_fai_4_3', 'mod_fai_4', 'crs_foundation_ai', 'A one-page AI policy for your week', 'reading', 7,
'## What you now know

AI is pattern-matching software. It is useful for first drafts and tidying, and unreliable on names, numbers and dates. It should not receive personal or confidential detail. Generated images and voices need labelling and consent. Scams now use the same fluency, so verify through a channel you trust.

## Your week

Pick one task you repeat every week and let the tool draft it. Pick one category of information you will never paste in. Pick one person you will tell about a suspicious message before you act on it.

## Where to go next

The tool directory has plain-English notes on which tools are free and what they keep. The scam checker takes two minutes. The community forum is the place to ask the question you think is too simple.

## The takeaway

Confidence comes from a small number of habits, repeated. You have them now.', 3, 0);
