import type { PostMeta } from "./blog";
import type { MediumPost } from "./medium";

/** One row in the blog list: a post on this site or a Medium story. */
export type WritingItem = {
  key: string;
  title: string;
  date: string;
  summary: string;
  tags: string[];
  readingMinutes: number;
  href: string;
  source: "site" | "medium";
};

export function mergeWriting(posts: PostMeta[], medium: MediumPost[]): WritingItem[] {
  const items: WritingItem[] = [
    ...posts.map((p) => ({ ...p, key: `site:${p.slug}`, href: `/blog/${p.slug}`, source: "site" as const })),
    ...medium.map((p) => ({ ...p, key: `medium:${p.url}`, href: p.url, source: "medium" as const })),
  ];
  return items.sort((a, b) => b.date.localeCompare(a.date));
}
