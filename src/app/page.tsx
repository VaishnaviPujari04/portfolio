import { About } from "@/components/site/about";
import { BlogTeaser } from "@/components/site/blog-teaser";
import { Contact } from "@/components/site/contact";
import { Experience } from "@/components/site/experience";
import { Faq } from "@/components/site/faq";
import { Footer } from "@/components/site/footer";
import { Freelance } from "@/components/site/freelance";
import { GithubStats } from "@/components/site/github-stats";
import { Guestbook } from "@/components/site/guestbook";
import { Hero } from "@/components/site/hero";
import { Nav } from "@/components/site/nav";
import { Projects } from "@/components/site/projects";
import { ScrollReveal } from "@/components/site/scroll-reveal";
import { Skills } from "@/components/site/skills";
import { Stats } from "@/components/site/stats";
import { cacheLife } from "next/cache";
import { getPosts } from "@/lib/blog";
import { getGithubSummary } from "@/lib/github";
import { guestbookConfigured } from "@/lib/guestbook";
import { getMediumPosts } from "@/lib/medium";
import { mergeWriting } from "@/lib/writing";

export default async function Home() {
  // Static page, re-rendered at most hourly so GitHub numbers stay fresh.
  "use cache";
  cacheLife("hours");
  const [github, posts, medium] = await Promise.all([getGithubSummary(), getPosts(), getMediumPosts()]);
  const isDev = process.env.NODE_ENV === "development";
  // Hide the guestbook in production until Supabase is configured.
  const showGuestbook = guestbookConfigured() || isDev;

  return (
    <>
      <div aria-hidden="true" className="bg-grid pointer-events-none fixed inset-0 -z-20 [mask-image:radial-gradient(ellipse_at_top,#000_20%,transparent_75%)]" />
      <Nav />
      <main>
        <Hero />
        <Stats />
        <Projects />
        <Experience />
        <Skills />
        <GithubStats data={github} />
        <About />
        <Freelance />
        <BlogTeaser items={mergeWriting(posts, medium)} />
        {showGuestbook ? <Guestbook setupHint={isDev} /> : null}
        <Faq />
        <Contact />
      </main>
      <Footer />
      <ScrollReveal />
    </>
  );
}
