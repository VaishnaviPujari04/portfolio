import "server-only";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { marked } from "marked";
import { cacheLife } from "next/cache";

export type PostMeta = {
  slug: string;
  title: string;
  date: string; // YYYY-MM-DD
  summary: string;
  tags: string[];
  readingMinutes: number;
};

const DIR = path.join(process.cwd(), "content", "blog");

/** Minimal front matter: `key: value` lines, with `[a, b]` lists. */
function parse(raw: string) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  const data: Record<string, string | string[]> = {};
  if (!match) return { data, body: raw };
  for (const line of match[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z]+):\s*(.*)$/);
    if (!kv) continue;
    const value = kv[2].trim();
    data[kv[1]] = value.startsWith("[")
      ? value.slice(1, -1).split(",").map((s) => s.trim()).filter(Boolean)
      : value.replace(/^["']|["']$/g, "");
  }
  return { data, body: match[2] };
}

function toMeta(slug: string, raw: string): PostMeta & { body: string } {
  const { data, body } = parse(raw);
  const words = body.split(/\s+/).filter(Boolean).length;
  return {
    slug,
    title: String(data.title ?? slug),
    date: String(data.date ?? ""),
    summary: String(data.summary ?? ""),
    tags: Array.isArray(data.tags) ? data.tags : [],
    readingMinutes: Math.max(1, Math.round(words / 220)),
    body,
  };
}

async function readAll() {
  let files: string[] = [];
  try {
    files = await readdir(DIR);
  } catch {
    return [];
  }
  const posts = await Promise.all(
    files
      .filter((f) => f.endsWith(".md") && !f.startsWith("_"))
      .map(async (f) => toMeta(f.replace(/\.md$/, ""), await readFile(path.join(DIR, f), "utf8")))
  );
  return posts.sort((a, b) => b.date.localeCompare(a.date));
}

export async function getPosts(): Promise<PostMeta[]> {
  "use cache";
  cacheLife("hours");
  return (await readAll()).map((p) => {
    const { body, ...meta } = p;
    void body;
    return meta;
  });
}

export async function getPost(slug: string) {
  "use cache";
  cacheLife("hours");
  const post = (await readAll()).find((p) => p.slug === slug);
  if (!post) return null;
  const { body, ...meta } = post;
  return { ...meta, html: await marked.parse(body, { gfm: true }) };
}

export function formatDate(date: string) {
  const d = new Date(`${date}T00:00:00Z`);
  return Number.isNaN(d.getTime())
    ? date
    : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}
