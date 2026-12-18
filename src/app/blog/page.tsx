import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { EmptyPosts, PostList } from "@/components/site/blog-teaser";
import { Footer } from "@/components/site/footer";
import { Nav } from "@/components/site/nav";
import { ScrollReveal } from "@/components/site/scroll-reveal";
import { getPosts } from "@/lib/blog";

export const metadata: Metadata = {
  title: "Blog · Vaishnavi Pujari",
  description: "Notes on APIs, testing and building with LLMs.",
};

export default async function BlogIndex() {
  "use cache";
  cacheLife("hours");
  const posts = await getPosts();

  return (
    <>
      <Nav />
      <main className="mx-auto min-h-[70svh] max-w-4xl px-5 pt-32 pb-20 sm:px-8">
        <p className="mb-3 font-mono text-signal text-xs">~/blog</p>
        <h1 className="font-semibold text-4xl tracking-tight">Writing</h1>
        <p className="mt-3 text-muted-foreground">
          Notes on APIs, testing and building with LLMs.
        </p>
        <div className="mt-10">{posts.length ? <PostList posts={posts} /> : <EmptyPosts />}</div>
      </main>
      <Footer />
      <ScrollReveal />
    </>
  );
}
