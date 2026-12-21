import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { formatDate } from "@/lib/blog";
import { profile } from "@/lib/data";
import { cn } from "@/lib/utils";
import type { WritingItem } from "@/lib/writing";
import { Medium } from "./brand-icons";
import { Chip, SectionHeading } from "./section-heading";

const rowClass =
  "group grid gap-2 px-6 py-5 transition-colors hover:bg-secondary/40 sm:grid-cols-[130px_1fr_auto] sm:items-baseline sm:gap-6";

function Row({ item }: { item: WritingItem }) {
  const external = item.source === "medium";
  const inner = (
    <>
      <span className="font-mono text-[12px] text-muted-foreground">{formatDate(item.date)}</span>
      <span>
        <span className="font-medium text-[17px] tracking-tight group-hover:text-signal">{item.title}</span>
        {item.summary ? (
          <span className="mt-1 block text-[14.5px] text-zinc-400 leading-relaxed">{item.summary}</span>
        ) : null}
        <span className="mt-3 flex flex-wrap items-center gap-1.5">
          {external ? (
            <Chip className="gap-1 border-signal/30 text-signal">
              <Medium className="size-3" /> on Medium <ArrowUpRight className="size-3" />
            </Chip>
          ) : null}
          {item.tags.map((t) => (
            <Chip key={t}>{t}</Chip>
          ))}
        </span>
      </span>
      <span className="hidden font-mono text-[12px] text-zinc-500 sm:block">{item.readingMinutes} min</span>
    </>
  );

  return external ? (
    <a className={rowClass} href={item.href} rel="noopener noreferrer" target="_blank">
      {inner}
    </a>
  ) : (
    <Link className={rowClass} href={item.href}>
      {inner}
    </Link>
  );
}

export function PostList({ items, className }: { items: WritingItem[]; className?: string }) {
  return (
    <ul className={cn("divide-y divide-border overflow-hidden rounded-xl border border-border bg-card", className)}>
      {items.map((item, i) => (
        <li data-reveal data-reveal-delay={i * 70} key={item.key}>
          <Row item={item} />
        </li>
      ))}
    </ul>
  );
}

export function EmptyPosts() {
  return (
    <div className="rounded-xl border border-border border-dashed bg-card/50 p-8 font-mono text-[13px]" data-reveal>
      <p className="text-muted-foreground">$ ls ~/blog</p>
      <p className="mt-2 text-zinc-300">0 posts</p>
      <p className="mt-4 font-sans text-[15px] text-muted-foreground">
        No posts yet. Notes on APIs, testing and building with LLMs will land here.
      </p>
    </div>
  );
}

/** Links next to the heading: every post on /blog, and the Medium profile. */
export function WritingLinks({ showAll }: { showAll: boolean }) {
  return (
    <div className="flex items-center gap-5 font-mono text-[13px] text-muted-foreground" data-reveal>
      {showAll ? (
        <Link className="inline-flex items-center gap-1.5 hover:text-signal" href="/blog">
          all posts <ArrowUpRight className="size-3.5" />
        </Link>
      ) : null}
      {profile.links.medium ? (
        <a
          className="inline-flex items-center gap-1.5 hover:text-signal"
          href={profile.links.medium}
          rel="noopener noreferrer"
          target="_blank"
        >
          <Medium className="size-3.5" /> medium <ArrowUpRight className="size-3.5" />
        </a>
      ) : null}
    </div>
  );
}

export function BlogTeaser({ items }: { items: WritingItem[] }) {
  return (
    <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8" id="blog">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <SectionHeading
          className="mb-0"
          intro="Write-ups on what I build and what I learn along the way, here and on Medium."
          path="blog"
          title="Writing"
        />
        <WritingLinks showAll={items.length > 0} />
      </div>
      <div className="mt-10">
        {items.length > 0 ? <PostList items={items.slice(0, 4)} /> : <EmptyPosts />}
      </div>
    </section>
  );
}
