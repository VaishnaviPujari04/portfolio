import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { EmptyPosts, PostList, WritingLinks } from "@/components/site/blog-teaser";
import { Footer } from "@/components/site/footer";
import { Nav } from "@/components/site/nav";
import { ScrollReveal } from "@/components/site/scroll-reveal";
import { getPosts } from "@/lib/blog";
import { getMediumPosts } from "@/lib/medium";
import { mergeWriting } from "@/lib/writing";

export const metadata: Metadata = {
  title: "Blog · Vaishnavi Pujari",
  description: "Notes on APIs, testing and building with LLMs.",
};

export default async function BlogIndex() {
  "use cache";
  cacheLife("hours");
  const [posts, medium] = await Promise.all([getPosts(), getMediumPosts()]);
  const items = mergeWriting(posts, medium);

  return (
    <>
      <Nav />
      <main className="mx-auto min-h-[70svh] max-w-4xl px-5 pt-32 pb-20 sm:px-8">
        <p className="mb-3 font-mono text-signal text-xs">~/blog</p>
        <h1 className="font-semibold text-4xl tracking-tight">Writing</h1>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-muted-foreground">
            Notes on APIs, testing and building with LLMs, plus essays on Medium.
          </p>
          <WritingLinks showAll={false} />
        </div>
        <div className="mt-10">{items.length ? <PostList items={items} /> : <EmptyPosts />}</div>
      </main>
      <Footer />
      <ScrollReveal />
    </>
  );
}
