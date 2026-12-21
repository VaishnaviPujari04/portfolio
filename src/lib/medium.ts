import "server-only";
import { cacheLife } from "next/cache";
import { profile } from "./data";

export type MediumPost = {
  title: string;
  url: string;
  date: string; // YYYY-MM-DD
  summary: string;
  tags: string[];
  readingMinutes: number;
};

/**
 * Last good copy of the feed, used when Medium can't be reached at build
 * time. Refresh it occasionally (or just leave it: the live feed wins).
 */
const SNAPSHOT: MediumPost[] = [
  {
    title: "Life Works Better in Small Commits",
    url: "https://medium.com/@vaishnavipujari2712/life-works-better-in-small-commits-e5add075b486",
    date: "2026-12-21",
    summary:
      "On the shortest day of the year, a lesson from Git about making progress even when it doesn’t feel like it.",
    tags: ["git", "self-improvement", "programming"],
    readingMinutes: 3,
  },
  {
    title: "The Best Debugging Tool I Know Is a Cup of Chai",
    url: "https://medium.com/@vaishnavipujari2712/the-best-debugging-tool-i-know-is-a-cup-of-chai-f52cf32f2d65",
    date: "2026-12-18",
    summary: "What stepping away from the screen taught me about code, and about almost everything else…",
    tags: ["self-improvement", "life-lessons", "programming"],
    readingMinutes: 4,
  },
  {
    title: "Up Coming Programming Languages",
    url: "https://medium.com/@vaishnavipujari2712/up-coming-programming-languages-1df7d1ae0c7f",
    date: "2023-11-28",
    summary:
      "Learning a new programming language does more than just educate users on one specific area of coding. It can also help them sharpen problem-solving skills, boost their…",
    tags: [],
    readingMinutes: 5,
  },
];

const decode = (s: string) =>
  s
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;|&rsquo;|&lsquo;/g, "'")
    .replace(/&ldquo;|&rdquo;/g, '"')
    .replace(/&mdash;/g, "—")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)));

const stripTags = (html: string) => decode(html.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();

const cdata = (s: string | undefined) => (s ?? "").replace(/^<!\[CDATA\[|\]\]>$/g, "").trim();

function tag(item: string, name: string) {
  const m = item.match(new RegExp(`<${name}>([\\s\\S]*?)</${name}>`));
  return m ? cdata(m[1]) : "";
}

function excerpt(html: string, max = 170) {
  // First real paragraph of the story, cut at a word boundary.
  const paragraphs = [...html.matchAll(/<p>([\s\S]*?)<\/p>/g)].map((m) => stripTags(m[1]));
  const first = paragraphs.find((p) => p.length > 40) ?? paragraphs[0] ?? "";
  if (first.length <= max) return first;
  return `${first.slice(0, first.lastIndexOf(" ", max))}…`;
}

export function parseMediumFeed(xml: string): MediumPost[] {
  const items = xml.match(/<item>[\s\S]*?<\/item>/g) ?? [];
  return items
    .map((item) => {
      const url = tag(item, "link").split("?")[0];
      const body = tag(item, "content:encoded");
      const date = new Date(tag(item, "pubDate"));
      return {
        title: decode(tag(item, "title")),
        url,
        date: Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10),
        summary: excerpt(body),
        tags: [...item.matchAll(/<category>([\s\S]*?)<\/category>/g)].map((m) => cdata(m[1])).slice(0, 3),
        readingMinutes: Math.max(1, Math.round(stripTags(body).split(" ").length / 220)),
      };
    })
    .filter((p) => p.title && /^https:\/\/medium\.com\//.test(p.url) && p.date);
}

const hidden = new Set<string>(profile.mediumHidden);

/** Your Medium stories, newest first, minus any listed in mediumHidden. */
export async function getMediumPosts(): Promise<MediumPost[]> {
  "use cache";
  cacheLife("hours");
  return (await fetchMediumPosts()).filter((p) => !hidden.has(p.title));
}

/** Live feed, re-checked at most hourly; the snapshot if Medium is unreachable. */
async function fetchMediumPosts(): Promise<MediumPost[]> {
  if (!profile.mediumUser) return [];
  try {
    const res = await fetch(`https://medium.com/feed/@${profile.mediumUser}`, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; portfolio-feed/1.0)" },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`Medium feed ${res.status}`);
    const posts = parseMediumFeed(await res.text());
    if (!posts.length) throw new Error("empty feed");
    return posts;
  } catch {
    return SNAPSHOT;
  }
}
