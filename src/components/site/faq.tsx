import Accordion4, { type Accordion4Item } from "@/components/watermelon/accordion-4";
import { profile } from "@/lib/data";
import { SectionHeading } from "./section-heading";

const linkClass = "text-signal underline-offset-4 hover:underline";

const items: Accordion4Item[] = [
  {
    value: "roles",
    title: "What roles are you looking for?",
    content:
      "Full-time Software Developer / SDE roles, ideally backend-leaning: REST APIs and services in TypeScript/Node.js, full-stack work with React, and features built on LLMs and RAG.",
  },
  {
    value: "notice",
    title: "When can you join?",
    content: "I can join within 30 days of an offer.",
  },
  {
    value: "location",
    title: "Where can you work? Are you open to relocating?",
    content:
      "I'm based in Pune and open to roles in Pune, Bengaluru or Mumbai. On-site, hybrid and remote all work for me.",
  },
  {
    value: "stack",
    title: "What's your strongest stack?",
    content:
      "TypeScript and Node.js with Express for APIs, React on the front end, and PostgreSQL or MongoDB for data. For AI work I use Python with FastAPI, ChromaDB and the Groq API.",
  },
  {
    value: "current",
    title: "What are you working on right now?",
    content:
      "I'm a Software Developer at EzyEV Technologies, building and testing backend APIs and microservices for an EV platform, supporting the React Native apps, and writing Cypress end-to-end tests for the console.",
  },
  {
    value: "testing",
    title: "Do you write tests?",
    content:
      "Yes. I write Cypress end-to-end tests at EzyEV and test APIs with Postman. I like knowing a feature works before it ships, not after.",
  },
  {
    value: "freelance",
    title: "Do you take freelance projects?",
    content: (
      <>
        Yes, in the evenings and on weekends, alongside my full-time role. I build websites and web
        apps, APIs, AI features and test suites. See{" "}
        <a className={linkClass} href="#freelance">
          how I work with clients
        </a>
        .
      </>
    ),
  },
  {
    value: "proof",
    title: "Where can I see your code and résumé?",
    content: (
      <>
        Every project above links to its source on{" "}
        <a className={linkClass} href={profile.links.github} rel="noopener noreferrer" target="_blank">
          GitHub
        </a>
        , and ResumeRadar and GitPulse have live demos. My one-page résumé is{" "}
        <a className={linkClass} href={profile.resume} rel="noopener" target="_blank">
          here as a PDF
        </a>
        .
      </>
    ),
  },
  {
    value: "contact",
    title: "What's the best way to reach you?",
    content: (
      <>
        Email me at{" "}
        <a className={linkClass} href={`mailto:${profile.email}`}>
          {profile.email}
        </a>
        , message me on{" "}
        <a className={linkClass} href={profile.links.linkedin} rel="noopener noreferrer" target="_blank">
          LinkedIn
        </a>
        , or use the <a className={linkClass} href="#contact">contact form</a> below. I usually reply within a day or two.
      </>
    ),
  },
];

export function Faq() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8" id="faq">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr]">
        <div>
          <SectionHeading
            intro="Quick answers to what recruiters usually ask first."
            path="faq"
            title="Recruiter FAQ"
          />
          <dl className="grid grid-cols-3 gap-px overflow-hidden rounded-xl border border-border bg-border font-mono text-[12px]" data-reveal>
            {[
              ["notice", "30 days"],
              ["cities", "PUN · BLR · BOM"],
              ["mode", "any"],
            ].map(([k, v]) => (
              <div className="bg-card px-4 py-3" key={k}>
                <dt className="text-muted-foreground">{k}</dt>
                <dd className="mt-1 text-foreground">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div data-reveal data-reveal-delay={100}>
          <Accordion4 defaultValue={["roles"]} items={items} />
        </div>
      </div>
    </section>
  );
}
