import {
  ArrowDown,
  ArrowUpRight,
  Check,
  Globe,
  Handshake,
  Mail,
  Server,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { freelance, profile, projects } from "@/lib/data";
import { Linkedin } from "./brand-icons";
import { Chip, SectionHeading } from "./section-heading";

const icons = { web: Globe, ai: Sparkles, api: Server, test: ShieldCheck } as const;

type Proof = (typeof freelance.services)[number]["proof"][number];

/** A proof entry is a project name (linked to its demo or repo) or a link. */
function resolveProof(p: Proof) {
  if (typeof p !== "string") return { label: p.label, href: p.href };
  const project = projects.find((x) => x.name === p);
  return { label: p, href: project ? (project.live ?? project.repo) : profile.links.github };
}

const mailto = `mailto:${profile.email}?subject=${encodeURIComponent(freelance.emailSubject)}&body=${encodeURIComponent(freelance.emailBody)}`;

export function Freelance() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8" id="freelance">
      <SectionHeading intro={freelance.intro} path="freelance" title={freelance.title} />

      {/* Availability */}
      <div
        className="mb-12 flex flex-col gap-4 rounded-xl border border-signal/30 bg-signal/[0.04] p-5 sm:flex-row sm:items-center sm:justify-between"
        data-reveal
      >
        <div>
          <p className="mb-1.5 flex items-center gap-2 font-mono text-[12px] text-signal">
            <span className="pulse-dot size-1.5 rounded-full bg-signal" />
            {freelance.badge}
          </p>
          <p className="max-w-2xl text-muted-foreground text-sm leading-relaxed">
            {freelance.availability}
          </p>
        </div>
        <a
          className="inline-flex h-10 shrink-0 items-center gap-2 self-start rounded-lg border border-border px-4 font-mono text-[13px] transition-colors hover:border-signal/60 hover:text-signal sm:self-center"
          href="#hire"
        >
          start a project <ArrowDown className="size-3.5" />
        </a>
      </div>

      {/* Services */}
      <h3 className="mb-5 font-mono text-muted-foreground text-xs tracking-wide" data-reveal>
        $ ls services/
      </h3>
      <ul className="grid gap-5 md:grid-cols-2">
        {freelance.services.map((s, i) => {
          const Icon = icons[s.icon];
          return (
            <li
              className="flex flex-col rounded-xl border border-border bg-card p-6 transition-colors hover:border-signal/40"
              data-reveal
              data-reveal-delay={(i % 2) * 90}
              key={s.title}
            >
              <div className="mb-4 flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-lg border border-border bg-secondary/60 text-signal">
                  <Icon className="size-5" />
                </span>
                <h4 className="font-semibold text-lg tracking-tight">{s.title}</h4>
              </div>
              <p className="text-muted-foreground text-sm leading-relaxed">{s.description}</p>

              <ul className="mt-5 space-y-2 text-sm">
                {s.includes.map((item) => (
                  <li className="flex gap-2.5" key={item}>
                    <Check className="mt-0.5 size-4 shrink-0 text-signal" />
                    <span className="text-zinc-300">{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-5 flex flex-wrap gap-1.5">
                {s.stack.map((t) => (
                  <Chip key={t}>{t}</Chip>
                ))}
              </div>

              <p className="mt-auto pt-5 font-mono text-[12px] text-zinc-500">
                see it in:{" "}
                {s.proof.map((p, j) => {
                  const { label, href } = resolveProof(p);
                  const external = href.startsWith("http");
                  return (
                    <span key={label}>
                      {j > 0 ? <span className="text-zinc-600"> · </span> : null}
                      <a
                        className="inline-flex items-center gap-0.5 text-zinc-300 underline-offset-4 hover:text-signal hover:underline"
                        href={href}
                        {...(external ? { rel: "noopener noreferrer", target: "_blank" } : {})}
                      >
                        {label}
                        {external ? <ArrowUpRight className="size-3" /> : null}
                      </a>
                    </span>
                  );
                })}
              </p>
            </li>
          );
        })}
      </ul>

      {/* Process */}
      <h3 className="mt-16 mb-5 font-mono text-muted-foreground text-xs tracking-wide" data-reveal>
        $ cat how-it-works.md
      </h3>
      <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {freelance.process.map((step, i) => (
          <li
            className="relative rounded-xl border border-border bg-card p-5"
            data-reveal
            data-reveal-delay={i * 70}
            key={step.title}
          >
            <span className="font-mono text-signal text-xs">{String(i + 1).padStart(2, "0")}</span>
            <h4 className="mt-2 font-semibold tracking-tight">{step.title}</h4>
            <p className="mt-2 text-muted-foreground text-sm leading-relaxed">{step.text}</p>
          </li>
        ))}
      </ol>

      {/* Promises + who it's for */}
      <div className="mt-16 grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-xl border border-border bg-card p-6" data-reveal>
          <h3 className="mb-5 flex items-center gap-2 font-semibold tracking-tight">
            <ShieldCheck className="size-4 text-signal" /> What you can expect
          </h3>
          <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
            {freelance.promises.map((p) => (
              <div key={p.title}>
                <dt className="font-medium text-sm">{p.title}</dt>
                <dd className="mt-1 text-muted-foreground text-sm leading-relaxed">{p.text}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="rounded-xl border border-border bg-card p-6" data-reveal data-reveal-delay={90}>
          <h3 className="mb-5 flex items-center gap-2 font-semibold tracking-tight">
            <Handshake className="size-4 text-signal" /> Who I work with
          </h3>
          <ul className="space-y-3 text-sm">
            {freelance.goodFit.map((g) => (
              <li className="flex gap-2.5" key={g}>
                <Check className="mt-0.5 size-4 shrink-0 text-signal" />
                <span className="text-zinc-300">{g}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Questions */}
      <h3 className="mt-16 mb-5 font-mono text-muted-foreground text-xs tracking-wide" data-reveal>
        $ freelance --help
      </h3>
      <dl className="grid gap-4 md:grid-cols-2">
        {freelance.faqs.map((f, i) => (
          <div
            className="rounded-xl border border-border bg-card p-5"
            data-reveal
            data-reveal-delay={(i % 2) * 90}
            key={f.q}
          >
            <dt className="font-medium">{f.q}</dt>
            <dd className="mt-2 text-muted-foreground text-sm leading-relaxed">{f.a}</dd>
          </div>
        ))}
      </dl>

      {/* Call to action */}
      <div
        className="mt-16 overflow-hidden rounded-2xl border border-signal/30 bg-gradient-to-br from-signal/[0.08] via-card to-card p-6 sm:p-10"
        data-reveal
        id="hire"
      >
        <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div>
            <h3 className="font-semibold text-2xl tracking-tight sm:text-3xl">Have a project in mind?</h3>
            <p className="mt-3 max-w-xl text-muted-foreground leading-relaxed">
              Tell me about it. Even a rough idea is enough. I&apos;ll reply with questions or next
              steps, and we&apos;ll take it from there. Pricing is something we discuss together once I
              understand what you need.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-signal px-5 font-medium text-primary-foreground transition-opacity hover:opacity-90"
                href={mailto}
              >
                <Mail className="size-4" /> Email me about a project
              </a>
              <a
                className="inline-flex h-11 items-center gap-2 rounded-lg border border-border px-5 font-medium transition-colors hover:border-signal/60 hover:text-signal"
                href={profile.links.linkedin}
                rel="noopener noreferrer"
                target="_blank"
              >
                <Linkedin className="size-4" /> Message on LinkedIn
              </a>
            </div>
            <p className="mt-4 break-all font-mono text-[12px] text-zinc-500">{profile.email}</p>
          </div>

          <div className="rounded-xl border border-border bg-background/60 p-5">
            <p className="mb-3 font-mono text-[12px] text-muted-foreground">
              for a quick, useful reply, include:
            </p>
            <ul className="space-y-2.5 text-sm">
              {freelance.brief.map((b) => (
                <li className="flex gap-2.5" key={b}>
                  <Check className="mt-0.5 size-4 shrink-0 text-signal" />
                  <span className="text-zinc-300">{b}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
