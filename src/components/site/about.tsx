"use client";

import { animate, stagger } from "animejs";
import { Code2, GraduationCap, HeartHandshake, Medal, Trophy } from "lucide-react";
import { useEffect, useRef } from "react";
import { achievements, education, profile } from "@/lib/data";
import { SectionHeading } from "./section-heading";

const icons = {
  trophy: Trophy,
  code: Code2,
  medal: Medal,
  heart: HeartHandshake,
} as const;

export function About() {
  const gridRef = useRef<HTMLUListElement>(null);

  // anime.js: achievement cards flip up one after another when seen.
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const cards = grid.querySelectorAll<HTMLElement>("[data-ach]");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      for (const c of cards) c.style.opacity = "1";
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        animate(cards, {
          opacity: [0, 1],
          rotateX: [-70, 0],
          translateY: [24, 0],
          duration: 900,
          delay: stagger(110),
          ease: "outElastic(1, .7)",
        });
      },
      { threshold: 0.3 }
    );
    io.observe(grid);
    return () => io.disconnect();
  }, []);

  return (
    <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8" id="about">
      <SectionHeading path="about" title="Operator profile" />

      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <div className="space-y-6">
          <div className="rounded-xl border border-border bg-card p-6" data-reveal>
            <p className="font-mono text-[12px] text-muted-foreground">$ cat about.md</p>
            <p className="mt-4 text-[15.5px] text-zinc-300 leading-relaxed">
              {profile.summary}
            </p>
            <dl className="mt-6 grid gap-x-6 gap-y-3 border-border border-t pt-5 font-mono text-[12.5px] sm:grid-cols-2">
              <div>
                <dt className="text-muted-foreground">location</dt>
                <dd className="mt-0.5">{profile.location}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">timezone</dt>
                <dd className="mt-0.5">{profile.tzLabel}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">focus</dt>
                <dd className="mt-0.5">{profile.focus}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">status</dt>
                <dd className="mt-0.5 text-signal">{profile.availability}</dd>
              </div>
            </dl>
          </div>

          <div className="rounded-xl border border-border bg-card p-6" data-reveal>
            <p className="flex items-center gap-2 font-mono text-[12px] text-muted-foreground">
              <GraduationCap className="size-4" /> education
            </p>
            <ol className="mt-4 space-y-4">
              {education.map((e) => (
                <li className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between" key={e.degree}>
                  <div>
                    <p className="font-medium">{e.degree}</p>
                    <p className="text-muted-foreground text-sm">{e.school}</p>
                  </div>
                  <p className="shrink-0 font-mono text-[12px] text-zinc-500">{e.period}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="flex flex-col rounded-xl border border-border bg-card p-6" data-reveal data-reveal-delay={100}>
          <p className="font-mono text-[12px] text-muted-foreground">$ achievements --all</p>
          <ul className="mt-4 grid flex-1 auto-rows-fr grid-cols-2 gap-3 [perspective:800px]" ref={gridRef}>
            {achievements.map((a) => {
              const Icon = icons[a.icon];
              return (
                <li
                  className="flex flex-col justify-between gap-6 rounded-lg border border-border bg-surface p-4 transition-colors [transform-origin:top] hover:border-signal/40"
                  data-ach
                  key={a.title}
                  style={{ opacity: 0 }}
                >
                  <span className="grid size-9 place-items-center rounded-md border border-border bg-background text-signal">
                    <Icon className="size-4" />
                  </span>
                  <div>
                    <p className="font-mono text-[10.5px] text-zinc-500 uppercase tracking-wider">
                      {a.kind}
                    </p>
                    <p className="mt-1 font-medium text-[14.5px] leading-snug">{a.title}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
