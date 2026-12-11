# Ask Andromeda (helper chat)

A small floating helper on every page. It answers common questions about
courses, sessions, scams, tools and booking, and hands over to a person when a
question needs one.

## How it works

| Part | File |
| --- | --- |
| Widget (no framework) | `src/components/ChatWidget.astro`, rendered from `Base.astro` |
| Endpoint | `src/pages/api/chat.ts` (`POST /api/chat`) |
| Grounding + fallback | `src/lib/chat-knowledge.ts` |

The browser sends `{ messages: [{ role, content }] }` (last 8 turns, 1000
characters each). The endpoint builds a system prompt from the live course list
plus fixed site facts and calls an OpenAI-compatible chat completions endpoint.

**No key configured:** the endpoint answers from a keyword-grounded fallback, so
the widget works in dev, preview and before any provider is connected. The UI
never shows an error.

## Optional provider

Set these Worker secrets/vars to use a model:

```bash
npx wrangler secret put CHAT_API_KEY       # provider API key
# optional
npx wrangler secret put CHAT_API_URL       # default https://api.openai.com/v1/chat/completions
npx wrangler secret put CHAT_MODEL         # default gpt-4o-mini
```

`OPENAI_API_KEY` is also accepted as a fallback for the key. Any
OpenAI-compatible `/chat/completions` endpoint works.

If the provider times out (12s), errors, or returns no text, the endpoint logs
the failure and returns the fallback answer with `source: "fallback"`.

## Grounding rules

- Courses are read from EmDash via `loadCourses()`, so published courses and
  their summaries are reflected without editing the prompt.
- Fixed facts: free community sessions, paid workplace workshops, sessions
  arranged on request (never invent dates or venues), scam checker, tool
  directory, contact address.
- The model is told to answer in at most 80 words, in plain British English,
  with no markdown, and to hand over to a person for legal, medical or financial
  questions.

## Privacy

- The conversation lives in page memory only; nothing is stored in D1 or
  localStorage.
- When a provider is configured, the last eight turns are sent to that provider.
  When it is not, messages never leave the Worker.
- The system prompt is server-side; client-supplied `system` roles are dropped
  by `sanitiseMessages()`.

## Accessibility

The trigger is a labelled button with `aria-expanded`/`aria-controls`. The panel
is a `dialog` with `aria-modal="false"` and a title. Escape closes it, outside
clicks close it, focus returns to the trigger, and the message log is
`aria-live="polite"`. Reduced-motion users get no panel animation.

## Local testing

```bash
npm run dev
# open any page, click Ask Andromeda, or:
curl -s http://localhost:4321/api/chat \
  -H 'Content-Type: application/json' \
  -d '{"messages":[{"role":"user","content":"I am a complete beginner"}]}'
```

Without a key, expect `{"reply": "...", "links": [...], "source": "fallback"}`.
