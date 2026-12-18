---
title: "Building an AI Chrome extension that reads job posts (Manifest V3 + Groq)"
date: 2026-12-18
summary: How my Job Post Analyzer extension pulls a job description out of any page, turns it into structured JSON with Llama 3.3, and why I chose bring-your-own-key over a backend.
tags: [chrome-extension, javascript, react, llm]
---

When you're job hunting, every posting takes three minutes to *really* read.
What's the actual role? Is the salary mentioned? Is "wear many hats" a red
flag for a junior role? I wanted a button that answers those questions for
whatever posting I'm looking at.

So I built [Job Post Analyzer](https://github.com/VaishnaviPujari04/job-post-analyzer-extension),
a Chrome extension (Manifest V3, React, Vite) that reads the job description
on the current tab, sends it to Llama 3.3 on Groq, and shows a structured
breakdown: role, company, location, experience, salary as stated, key skills,
red flags, green flags, a short summary and who the role suits.

This post covers the parts that were new to me: how the three pieces of an
extension talk to each other, getting clean text out of an unknown web page,
making an LLM return reliable JSON, and where the API key should live.

## Three contexts, two messages

A Chrome extension isn't one program. It's three separate JavaScript contexts
that can't share variables:

- **The popup** (my React app) opens when you click the toolbar icon and
  disappears when you click away.
- **The content script** runs *inside* the web page, so it can read the DOM.
- **The background service worker** runs in the background; in Manifest V3 it
  starts on demand and gets shut down when idle.

The whole feature is two message round-trips, coordinated by the popup:

```js
const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
if (!tab?.id) throw new Error('No active tab found.');

const extraction = await chrome.tabs.sendMessage(tab.id, { type: 'EXTRACT_JOB_TEXT' });
if (!extraction?.success) {
  throw new Error(extraction?.error || 'Could not read this page.');
}
if (extraction.text.length < 100) {
  throw new Error('This page does not look like a job posting (too little text found).');
}

setStatus('analyzing');

const response = await chrome.runtime.sendMessage({
  type: 'ANALYZE_JOB',
  payload: { jobText: extraction.text, apiKey }
});
```

1. The popup asks the content script: *what's on this page?*
2. The popup hands that text to the service worker, which calls the LLM.

Keeping the network call in the service worker means the popup stays pure UI,
and the same worker could later power a right-click menu or a badge.

### The `return true` gotcha

This one cost me an evening. A `chrome.runtime.onMessage` listener must
**return `true`** if it's going to call `sendResponse` asynchronously.
Otherwise Chrome closes the channel as soon as the listener returns, and the
popup gets `undefined` long before the LLM has answered:

```js
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'ANALYZE_JOB') {
    (async () => {
      try {
        const { jobText, apiKey } = message.payload;
        const result = await analyzeJobPost(jobText, apiKey);
        sendResponse({ success: true, data: result });
      } catch (err) {
        sendResponse({ success: false, error: err.message });
      }
    })();
    return true; // async response — keep the channel open
  }
});
```

The listener itself can't be `async`, because an async function returns a
Promise, not `true`. Hence the async IIFE inside a synchronous listener.

## Reading a job description off any website

Every job board structures its pages differently, so the content script tries
known selectors first and falls back to something generic:

```js
function extractJobText() {
  const knownSelectors = [
    '.jobs-description__content',      // LinkedIn
    '.jobsearch-jobDescriptionText',    // Indeed
    '.job-desc',                        // Naukri
    '[data-testid="jobDescriptionText"]',
    'article',
    'main'
  ];

  for (const selector of knownSelectors) {
    const el = document.querySelector(selector);
    if (el && el.innerText && el.innerText.trim().length > 200) {
      return el.innerText.trim();
    }
  }

  // Fallback: whole page text, trimmed to a reasonable size
  return document.body.innerText.trim();
}
```

The `length > 200` check matters: an empty or collapsed description element
shouldn't win just because the selector matched. Then the text is cleaned and
**capped**:

```js
function cleanText(raw) {
  return raw
    .replace(/\n{3,}/g, '\n\n')   // collapse excessive blank lines
    .replace(/[ \t]{2,}/g, ' ')   // collapse repeated spaces
    .slice(0, 12000);             // cap length — keeps Groq token usage predictable
}
```

12,000 characters is roughly 3,000 tokens. That keeps every request fast and
predictably cheap, at the cost of occasionally cutting off the very end of a
very long posting.

## Making the LLM return JSON you can render

The popup renders cards and chips, so it needs JSON, not prose. Two things
made the output reliable.

**1. Put the exact shape in the prompt, with comments.** The system prompt
spells out every field and what goes in it:

```text
Return this exact shape:
{
  "role_title": string,
  "company": string,
  "location": string,
  "employment_type": string,       // e.g. "Full-time", "Internship", "Contract", or "Unknown"
  "experience_required": string,   // e.g. "0-2 years", "Unknown"
  "salary_range": string,          // as stated, or "Not disclosed"
  "key_skills": string[],          // top 8-10 technical/soft skills mentioned
  "red_flags": string[],           // ... Empty array if none found — do not invent flags.
  "green_flags": string[],         // clear growth path, mentorship, defined tech stack, reasonable scope
  "summary": string,               // 2-3 sentence plain-language summary
  "fit_score_note": string         // one sentence on what kind of candidate this role suits best
}

Base every field only on the text given. If information is missing, use "Unknown" or an empty array — never fabricate.
```

The "do not invent flags" and "never fabricate" lines matter a lot. Without
them, the model happily invents a salary range or a red flag to fill the
field. "Not disclosed" is a perfectly good answer.

**2. Use a low temperature and parse defensively.** This is extraction, not
creative writing, so `temperature` is 0.2. Even when told "no markdown",
models sometimes wrap JSON in fences, so I strip them before parsing:

```js
  const data = await response.json();
  const raw = data.choices?.[0]?.message?.content ?? '';

  // Model occasionally wraps JSON in ```json fences despite instructions — strip defensively
  const cleaned = raw.replace(/```json|```/g, '').trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    throw new Error('Could not parse analysis response. Try again.');
  }
```

## Where should the API key live?

This was the most interesting design decision. There were two options:

| | Bring your own key (what I chose) | Backend proxy |
| --- | --- | --- |
| Hosting cost | None | A server to run |
| Shared secret to leak | None | One key for all users |
| Rate limits | Per user | Shared, needs limiting |
| Setup for users | Paste a free Groq key once | Nothing |

With bring-your-own-key, each user pastes a free Groq key once. It's stored in
`chrome.storage.local` and only ever sent to `api.groq.com`, which is the only
host in the manifest's `host_permissions`. There's no server of mine in the
middle and no shared key in the code. The trade-off is a little friction on
first use. If this ever had real users, I'd move the call behind a small
`/analyze` endpoint with rate limiting.

## What I'd change next

Shipping it taught me where version 1 can improve:

- **Tighter permissions.** The content script is declared for `<all_urls>`,
  so it's injected into every page, and Chrome's install warning reflects
  that. The cleaner MV3 pattern is to drop the static content script and call
  `chrome.scripting.executeScript` only when you click the button, under
  `activeTab`. That's least-privilege in practice. It also fixes the "Receiving
  end does not exist" error on tabs that were open before the extension was
  installed.
- **Real JSON guarantees.** Use the API's JSON mode and validate the result
  against a schema (for example with zod), so a malformed field can never
  break the popup.
- **Keep results when the popup closes.** The popup owns the response, so
  clicking away loses it. Caching each analysis by URL in `chrome.storage`
  would make reopening instant and free.
- **Watch the selectors.** Class names like `.jobs-description__content`
  change when sites redesign. The generic fallback keeps it working, but with
  more page noise.

## Takeaways

1. **An extension is a small distributed system.** Design the messages first.
   And remember `return true`.
2. **Tell the model what "missing" looks like.** "Not disclosed" and empty
   arrays beat confident fabrication.
3. **Secrets are architecture.** Choosing bring-your-own-key shaped
   everything from permissions to cost.

Code and install steps are on [GitHub](https://github.com/VaishnaviPujari04/job-post-analyzer-extension).
Load it unpacked, add a free Groq key and open any job posting.
