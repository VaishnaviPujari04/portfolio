import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { formatDate, type PostMeta } from "@/lib/blog";
import { cn } from "@/lib/utils";
import { Chip, SectionHeading } from "./section-heading";

export function PostList({ posts, className }: { posts: PostMeta[]; className?: string }) {
  return (
    <ul className={cn("divide-y divide-border overflow-hidden rounded-xl border border-border bg-card", className)}>
      {posts.map((p, i) => (
        <li data-reveal data-reveal-delay={i * 70} key={p.slug}>
          <Link
            className="group grid gap-2 px-6 py-5 transition-colors hover:bg-secondary/40 sm:grid-cols-[130px_1fr_auto] sm:items-baseline sm:gap-6"
            href={`/blog/${p.slug}`}
          >
            <span className="font-mono text-[12px] text-muted-foreground">{formatDate(p.date)}</span>
            <span>
              <span className="font-medium text-[17px] tracking-tight group-hover:text-signal">{p.title}</span>
              {p.summary ? (
                <span className="mt-1 block text-[14.5px] text-zinc-400 leading-relaxed">{p.summary}</span>
              ) : null}
              {p.tags.length ? (
                <span className="mt-3 flex flex-wrap gap-1.5">
                  {p.tags.map((t) => (
                    <Chip key={t}>{t}</Chip>
                  ))}
                </span>
              ) : null}
            </span>
            <span className="hidden font-mono text-[12px] text-zinc-500 sm:block">{p.readingMinutes} min</span>
          </Link>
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

export function BlogTeaser({ posts }: { posts: PostMeta[] }) {
  return (
    <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8" id="blog">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <SectionHeading
          className="mb-0"
          intro="Write-ups on what I build and what I learn along the way."
          path="blog"
          title="Writing"
        />
        {posts.length > 0 ? (
          <Link
            className="inline-flex items-center gap-1.5 font-mono text-[13px] text-muted-foreground hover:text-signal"
            data-reveal
            href="/blog"
          >
            all posts <ArrowUpRight className="size-3.5" />
          </Link>
        ) : null}
      </div>
      <div className="mt-10">
        {posts.length > 0 ? <PostList posts={posts.slice(0, 3)} /> : <EmptyPosts />}
      </div>
    </section>
  );
}
