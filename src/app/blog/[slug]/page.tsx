import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Chip } from "@/components/site/section-heading";
import { Footer } from "@/components/site/footer";
import { Nav } from "@/components/site/nav";
import { formatDate, getPost, getPosts } from "@/lib/blog";

// Cache Components needs at least one param at build time; with no posts yet
// a placeholder is returned and rendered as a 404.
const PLACEHOLDER = "__no-posts__";

export async function generateStaticParams() {
  const posts = await getPosts();
  return posts.length ? posts.map((p) => ({ slug: p.slug })) : [{ slug: PLACEHOLDER }];
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = slug === PLACEHOLDER ? null : await getPost(slug);
  return post
    ? {
        title: `${post.title} · Vaishnavi Pujari`,
        description: post.summary,
        alternates: { canonical: `/blog/${post.slug}` },
        openGraph: {
          type: "article",
          title: post.title,
          description: post.summary,
          url: `/blog/${post.slug}`,
          publishedTime: post.date,
          authors: ["Vaishnavi Pujari"],
          tags: post.tags,
        },
        twitter: { card: "summary_large_image", title: post.title, description: post.summary },
      }
    : { title: "Post not found" };
}

export default async function PostPage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const post = slug === PLACEHOLDER ? null : await getPost(slug);
  if (!post) notFound();

  return (
    <>
      <Nav />
      <main className="mx-auto max-w-3xl px-5 pt-32 pb-20 sm:px-8">
        <Link className="inline-flex items-center gap-1.5 font-mono text-[12.5px] text-muted-foreground hover:text-signal" href="/blog">
          <ArrowLeft className="size-3.5" /> cd ~/blog
        </Link>
        <h1 className="mt-6 font-semibold text-4xl leading-tight tracking-tight sm:text-5xl">{post.title}</h1>
        <p className="mt-4 font-mono text-[12.5px] text-muted-foreground">
          {formatDate(post.date)} · {post.readingMinutes} min read
        </p>
        {post.tags.length ? (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {post.tags.map((t) => (
              <Chip key={t}>{t}</Chip>
            ))}
          </div>
        ) : null}
        <article
          className="post-body mt-10"
          // Posts are Markdown files from this repo, written by the site owner.
          dangerouslySetInnerHTML={{ __html: post.html }}
        />
      </main>
      <Footer />
    </>
  );
}
