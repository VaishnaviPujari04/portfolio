# vaishnavi.dev - portfolio

Dark, terminal-styled portfolio for Vaishnavi Pujari.

**Stack:** Next.js 16 (App Router, Cache Components) · Tailwind CSS 4 · anime.js 5 · Apache ECharts 6 · KokonutUI · Watermelon UI · TypeScript

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
```

## Edit content

Everything you'd want to change is in **`src/lib/data.ts`**: profile, experience,
projects, skills, the skills-radar values (self-assessed: tune them), stats,
education and achievements. Components only read from it.

- Resume: replace `public/Vaishnavi_Pujari_Resume.pdf` (keep the name, or update `profile.resume`).
- Project screenshots: `public/projects/*.png`, referenced by `image` in `projects`.

## Where each library is used

| Library | Used for |
| --- | --- |
| anime.js | hero intro + boot-log timeline, scroll reveals, count-up stats, project filter transition, achievement card flip-in, guestbook entries |
| Apache ECharts | skills radar, GitHub language donut, repos-per-month bars |
| KokonutUI | ⌘K command palette (`action-search-bar`), glitch name, slide-text buttons, interactive dot-field hero background, guestbook signature pad |
| Watermelon UI | project filter tabs (`continuous-tabs`), floating-label inputs, copy-email button, FAQ accordion (`accordion-4`) |

Registry components live in `src/components/kokonutui` and `src/components/watermelon`
and are excluded from lint so they stay as published.

## Live GitHub section

`src/lib/github.ts` fetches the public profile and repos server-side, cached for an
hour (`"use cache"` + `cacheLife("hours")`). If GitHub is unreachable it falls back
to a snapshot in the same file.

## Guestbook (Supabase)

Visitors leave a name, a short message and a drawn signature. Entries are stored
in Supabase and go through `/api/guestbook`, which validates everything, keeps
only the signature's path data (never raw SVG), uses a hidden honeypot field and
allows one entry per visitor every 10 minutes.

1. Create a free project at supabase.com.
2. SQL Editor → paste `supabase/guestbook.sql` → Run.
3. Project Settings → API: copy the **Project URL** and the **service_role** key into
   `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` (in `.env.local` locally, and in
   Vercel → Environment Variables). Keep the service key server-only.
4. Redeploy. Until both values are set, the guestbook is hidden in production
   (and shows a setup hint in `npm run dev`).

To hide an entry, set `approved` to false in the Supabase Table Editor. To review
every entry before it appears, change the column default to `false`.

## Blog

The blog lists your **Medium** stories. They're read from your public Medium feed
(`profile.mediumUser` in `src/lib/data.ts`) and refreshed at most hourly, so a new
story appears on the site without any change here. To leave a story off the site,
add its exact title to `profile.mediumHidden`. If Medium can't be reached during a
build, the saved copy in `src/lib/medium.ts` is shown instead.

You can still publish a post on the site itself: copy `content/blog/_template.md` to
`content/blog/your-slug.md` and write. It appears at `/blog/your-slug`, mixed in with
the Medium stories by date. Files starting with `_` are ignored.

The site also serves `/sitemap.xml` and `/robots.txt`. Set `NEXT_PUBLIC_SITE_URL`
once you have a custom domain so those links point to it.

## Contact form

Set `NEXT_PUBLIC_WEB3FORMS_KEY` (see `.env.example`) to receive messages by email.
Without it, submitting opens the visitor's mail app with the message pre-filled.

## Deploy (Vercel)

1. Push this folder to a GitHub repo.
2. Import it at vercel.com/new (framework is detected automatically).
3. Add environment variables from `.env.example` as needed (guestbook, contact form, GitHub token).
