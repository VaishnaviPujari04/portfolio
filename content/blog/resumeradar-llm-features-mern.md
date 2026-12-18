---
title: "ResumeRadar: shipping LLM features in a MERN app (and testing them with Cypress)"
date: 2026-12-18
summary: What I learned building an AI résumé analyzer with React, Express, MongoDB and Llama 3.3. Prompts as contracts, parsing messy job pages, and a 94-test Cypress suite.
tags: [mern, llm, cypress, testing]
---

[ResumeRadar](https://resume-radar-h531.vercel.app/) started as one question:
*how well does my résumé match this job?* It grew into a small career toolkit.
You upload a résumé (PDF or DOCX) and a job description, and get a match score,
missing keywords, strengths and concrete suggestions. From that one analysis
you can generate a cover letter, rewrite bullets or the whole résumé, practise
interview questions, run an ATS-readability check, compare two résumés
head-to-head, and share a read-only report link.

It's a MERN app: React 19 with Vite and Tailwind on the front end, and
Express 5 with MongoDB/Mongoose on the back end. Every AI feature calls Llama
3.3 70B through Groq's API. This post is about the parts that weren't
"just CRUD": making an LLM behave like an API, getting a clean job
description out of real job pages, and testing all of it end to end.

## One analysis, many features

The design decision that kept the app simple: **the analysis is the hub.**
When you analyze a résumé against a job description, I store the extracted
résumé text, the job description and the result as one `Analysis` document.
The cover letter, rewriter, interview prep and ATS simulator all take an
`analysisId` and reuse that stored text. So you upload once and every other
tool works from the same source, and your history page ties it all together.

## Reading PDFs and DOCX files

Uploads go through `multer` with in-memory storage, a MIME allow-list and a
5 MB cap:

```js
export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
});
```

Then one small function handles both formats, using `pdf-parse` for PDFs and
`mammoth` for Word files:

```js
export async function extractTextFromFile(buffer, mimetype) {
  if (mimetype === "application/pdf") {
    const data = await pdfParse(buffer);
    return data.text;
  }

  if (mimetype === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  }

  throw new Error("Unsupported file type");
}
```

If fewer than 30 characters come out, the file is almost certainly a scanned
image, and the user is told so straight away.

## Treat the prompt as an API contract

The front end renders a score dial, keyword chips and lists, so it needs JSON
in an exact shape, every time. I write prompts like an API spec: what each
field means, its limits, and the exact structure.

```text
Respond ONLY with a valid JSON object. No explanation, no markdown, no backticks — just raw JSON.

Rules:
- matchScore: honest 0-100 score based on keyword match, skills, experience relevance
- missingKeywords: specific technical skills, tools, certifications from JD not in resume (max 10)
- strengths: specific things in the resume that match this JD well (3-4 points)
- suggestions: concrete actionable improvements for this specific role (3-4 points)

JSON structure:
{
  "matchScore": <number 0-100>,
  "missingKeywords": [<specific missing skills/keywords>],
  "strengths": [<specific matching strengths>],
  "suggestions": [<specific actionable improvements>]
}
```

Limits like "max 10" and "3-4 points" keep the UI predictable. The word
*specific* appears four times on purpose. Without it you get advice like
"add more relevant skills", which helps no one.

Temperature is tuned per feature: 0.2–0.3 for scoring and the ATS simulator
(consistency matters), 0.5–0.7 for the cover letter and rewriter (some voice
is welcome). The rewrite prompt also says *"do NOT invent fake companies,
degrees, or experiences"*. A résumé tool that fabricates is worse than none.

### Parse like the model will disobey

Even with "no backticks" in the prompt, a model sometimes wraps its JSON in a
code fence or adds a sentence before it. So the parser has two layers: strip
fences and try, then pull out the outermost `{...}` and try again:

```js
function parseGroqResponse(rawText) {
  try {
    const cleaned = rawText.replace(/```json|```/g, "").trim();
    return JSON.parse(cleaned);
  } catch {
    // Try to extract JSON block if there's extra text around it
    const jsonMatch = rawText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    throw new Error("Failed to parse AI response. Please try again.");
  }
}
```

Only after both fail does the user see an error, and it's a friendly one.

## Getting the job description from a URL

Pasting a job description is tedious, so you can paste a link instead. Real
job pages are a mess, though: navigation, cookie banners, "similar jobs"
lists, and markup that changes between sites.

The scraper is a hybrid. First it strips `script`, `style`, `nav`, `header`
and `footer` and tries known description selectors for common job boards.
Then, whatever it found (or the whole body if it found nothing), it asks the
LLM to extract just the job description, and keeps the AI version if it's
more complete:

```js
  // Always run AI fallback — it cleans up whatever we got OR extracts from body
  const bodyText = jobText.length > 200
    ? jobText
    : $("body").text().trim();

  const aiResult = await extractJdWithAI(bodyText);
  if (aiResult && aiResult.length > jobText.length) {
    jobText = aiResult;
  }

  return jobText;
```

For LinkedIn, the scraper pulls the job ID out of the URL and requests
LinkedIn's public guest job-posting page, which is much cleaner than the full
site. And when a site blocks scraping or the text is too short, the UI says
so and switches to **Type Manually** instead of failing. Scraping will always
be fragile, so it's designed to fail gracefully.

## Sharing without leaking

You can share a report with a mentor through a public link. The share ID is
random (`crypto.randomBytes(8)`), sharing can be revoked, and the public
endpoint deliberately leaves out the sensitive parts:

```js
    const analysis = await Analysis.findOne({
      shareId,
      isShared: true,
    }).select("-resumeText -userId"); // never expose resume text or user ID
```

The shared page shows the score, keywords, strengths and suggestions, plus
only the first 300 characters of the job description. Your résumé itself
never leaves your account.

## 94 end-to-end tests with Cypress

LLM features are easy to demo and easy to break, so I wrote a Cypress suite that drives the real app through a browser:
**94 tests in 13 groups**, covering the landing page, sign-up and login, the
dashboard, navigation, the analyze flow, cover letters, the rewriter,
interview prep, the ATS simulator, comparison, history and the public shared
report.

Two patterns made the suite fast and stable. First, it signs up **one** fresh
user for the whole run, using a timestamped email so runs never collide:

```js
const TIMESTAMP = Date.now();
const TEST_EMAIL = `test_${TIMESTAMP}@resumeradar.com`;
```

Second, it logs in through `cy.session`, which caches the session between
tests and checks it's still valid via the JWT in localStorage:

```js
Cypress.Commands.add("loginSession", () => {
  cy.session(
    `user_${TIMESTAMP}`,
    () => {
      cy.visit("/login");
      cy.get("input").eq(0).clear().type(TEST_EMAIL);
      cy.get("input").eq(1).clear().type(TEST_PASSWORD);
      cy.contains("button", /Sign In/i).click();
      cy.url({ timeout: 15000 }).should("include", "/dashboard");
    },
    {
      validate() {
        expect(window.localStorage.getItem("rr_token")).to.be.a("string");
      },
    },
  );
});
```

Uploads are tested with real fixture files via `selectFile`, so the file
input, size display and clear button are all exercised the way a user would.

## What I'd do differently

- **Make the score partly deterministic.** Today the match score is the
  model's judgement. It handles synonyms well, but the same inputs can score
  slightly differently between runs. A better design computes keyword overlap
  in code and lets the LLM explain and adjust it.
- **One LLM client, not seven.** Each feature grew its own Groq call. A
  single helper with JSON mode, schema validation, timeouts and retries would
  remove a whole class of bugs.
- **Rate-limit every AI route.** Every analysis costs tokens, so each AI
  endpoint the UI calls needs a per-user limit, not just some of them.
- **Stub the AI in some tests.** Hitting the real model keeps the suite
  honest, but intercepting the AI calls in some tests would make them faster
  and fully deterministic.

## Takeaways

1. **Design around one core object.** The `Analysis` hub made seven features
   feel like one product.
2. **Prompts are contracts, and parsers are the enforcement.** Specify the
   shape exactly, then parse as if the model will ignore you.
3. **Test the flows users actually click.** A browser-driven suite is what
   lets me change prompts and pages without fear.

Try it [live](https://resume-radar-h531.vercel.app/) or read the code on
[GitHub](https://github.com/VaishnaviPujari04/ResumeRadar).
