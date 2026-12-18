"use client";

import { animate, stagger } from "animejs";
import {
  ArrowUpRight,
} from "lucide-react";
import { Github } from "./brand-icons";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { ContinuousTabs } from "@/components/watermelon/continuous-tabs";
import { moreRepos, type Project, projects } from "@/lib/data";
import { Chip, SectionHeading } from "./section-heading";

const tabs = [
  { id: "all", label: "All" },
  { id: "ai", label: "AI & LLM" },
  { id: "fullstack", label: "Full-stack" },
  { id: "tools", label: "Tools" },
];

function Preview({ project }: { project: Project }) {
  if (project.image) {
    return (
      <Image
        alt={`${project.name} screenshot`}
        className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        height={906}
        sizes="(min-width: 1024px) 540px, 100vw"
        src={project.image}
        width={1887}
      />
    );
  }
  return (
    <div className="flex h-full flex-col justify-center gap-1.5 overflow-hidden pt-12 text-[11px] sm:text-[12px] bg-[radial-gradient(ellipse_at_top_left,rgb(166_242_139/0.08),transparent_60%)] px-6 pb-5 font-mono leading-relaxed">
      <p className="mb-2 text-[10px] text-zinc-500 uppercase tracking-widest">
        example run
      </p>
      {project.preview?.map((line, i) => (
        <p
          className={
            i === 0
              ? "text-foreground"
              : line.startsWith("200")
                ? "text-signal"
                : "text-zinc-400"
          }
          key={line}
        >
          {line}
        </p>
      ))}
    </div>
  );
}

export function Projects() {
  const [filter, setFilter] = useState("all");
  const gridRef = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  const shown = useMemo(
    () =>
      filter === "all"
        ? projects
        : projects.filter((p) => p.category.includes(filter as never)),
    [filter]
  );

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const grid = gridRef.current;
    if (!grid) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    animate(grid.querySelectorAll("[data-card]"), {
      opacity: [0, 1],
      translateY: [16, 0],
      scale: [0.985, 1],
      duration: 550,
      delay: stagger(70),
      ease: "outExpo",
    });
  }, [filter]);

  return (
    <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8" id="work">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <SectionHeading
          className="mb-0"
          intro="Things I designed, built and deployed end to end: APIs, LLM pipelines and the UIs on top."
          path="work"
          title="Recent deployments"
        />
        <div className="shrink-0" data-reveal>
          <ContinuousTabs
            defaultActiveId="all"
            onChange={setFilter}
            tabs={tabs}
          />
        </div>
      </div>

      <div className="mt-10 grid gap-5 md:grid-cols-2" ref={gridRef}>
        {shown.map((p) => {
          const idx = projects.indexOf(p) + 1;
          return (
            <article
              className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-zinc-600"
              data-card
              data-reveal
              data-reveal-delay={(idx % 2) * 90}
              key={p.slug}
            >
              <div className="relative aspect-[16/8.5] min-h-56 overflow-hidden border-border border-b bg-surface">
                <Preview project={p} />
                <span className="absolute top-3 left-3 rounded-md border border-white/10 bg-black/60 px-2 py-0.5 font-mono text-[11px] text-zinc-300 backdrop-blur">
                  {String(idx).padStart(2, "0")} · {p.year}
                </span>
                {p.live ? (
                  <span className="absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-md border border-signal/30 bg-black/60 px-2 py-0.5 font-mono text-[11px] text-signal backdrop-blur">
                    <span className="pulse-dot size-1.5 rounded-full bg-signal" />
                    live
                  </span>
                ) : null}
              </div>

              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-semibold text-xl tracking-tight">{p.name}</h3>
                  <p className="font-mono text-[12px] text-muted-foreground">
                    {p.tagline}
                  </p>
                </div>
                <p className="mt-3 text-[15px] text-zinc-300 leading-relaxed">
                  {p.description}
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {p.stack.map((s) => (
                    <Chip key={s}>{s}</Chip>
                  ))}
                </div>
                <div className="mt-auto flex items-center gap-2 pt-6 font-mono text-[13px]">
                  {p.live ? (
                    <a
                      className="inline-flex items-center gap-1.5 rounded-lg bg-signal px-3 py-1.5 font-medium text-primary-foreground transition-opacity hover:opacity-90"
                      href={p.live}
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      open live <ArrowUpRight className="size-3.5" />
                    </a>
                  ) : null}
                  <a
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-muted-foreground transition-colors hover:border-zinc-500 hover:text-foreground"
                    href={p.repo}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    <Github className="size-3.5" /> source
                  </a>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <div className="mt-10 rounded-xl border border-border border-dashed p-5" data-reveal>
        <p className="mb-3 font-mono text-[12px] text-muted-foreground">
          $ ls ~/more-builds
        </p>
        <ul className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
          {moreRepos.map((r) => (
            <li key={r.name}>
              <a
                className="group flex flex-col gap-0.5 rounded-md py-1 text-sm sm:flex-row sm:items-baseline sm:justify-between sm:gap-3"
                href={r.href}
                rel="noopener noreferrer"
                target="_blank"
              >
                <span className="text-foreground group-hover:text-signal">
                  {r.name}
                </span>
                <span className="min-w-0 font-mono text-[11.5px] text-zinc-500 sm:truncate">
                  {r.note}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
