"use client";

import { animate, createTimeline, stagger } from "animejs";
import { ArrowDownRight, MapPin } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import DotField from "@/components/kokonutui/dot-field";
import GlitchText from "@/components/kokonutui/glitch-text";
import SlideTextButton from "@/components/kokonutui/slide-text-button";
import { profile } from "@/lib/data";

const bootLines: { tag?: string; text: string }[] = [
  { text: "$ ./boot --profile vaishnavi" },
  { tag: "ok", text: "stack      typescript · node · react · python · java" },
  { tag: "ok", text: "backend    rest apis · jwt · fastapi · kafka · mqtt" },
  { tag: "ok", text: "data       postgresql · mongodb · supabase · chromadb" },
  { tag: "ok", text: "testing    cypress e2e · postman" },
  { tag: "ok", text: "shipped    resumeradar · gitpulse · rag-chatbot" },
  { tag: "→", text: "status     open to SDE roles" },
];

function useClock(timeZone: string) {
  const [now, setNow] = useState<string>("--:--:--");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
      timeZone,
    });
    const tick = () => setNow(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [timeZone]);
  return now;
}

export function Hero() {
  const termRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const clock = useClock(profile.timezone);

  useEffect(() => {
    const term = termRef.current;
    const intro = introRef.current;
    if (!(term && intro)) return;
    const lines = term.querySelectorAll<HTMLElement>("[data-line]");
    const introItems = intro.querySelectorAll<HTMLElement>("[data-intro]");

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      for (const el of [...lines, ...introItems]) el.style.opacity = "1";
      return;
    }

    const intro$ = animate(introItems, {
      opacity: [0, 1],
      translateY: [22, 0],
      duration: 900,
      delay: stagger(90, { start: 100 }),
      ease: "outExpo",
    });

    const tl = createTimeline({ delay: 450 });
    lines.forEach((line, i) => {
      tl.add(
        line,
        {
          opacity: [0, 1],
          translateX: [-8, 0],
          duration: 380,
          ease: "outQuad",
        },
        i === 0 ? 0 : "+=140"
      );
    });

    return () => {
      intro$.revert();
      tl.revert();
    };
  }, []);

  return (
    <section className="relative isolate overflow-hidden" id="top">
      <DotField
        className="absolute inset-0 -z-10 min-h-0 bg-transparent text-[#34343c] dark:bg-transparent dark:text-[#34343c]"
        spacing={18}
      >
        {null}
      </DotField>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-b from-transparent to-background"
      />

      <div className="pointer-events-none mx-auto grid min-h-[100svh] max-w-6xl items-center gap-12 px-5 pt-28 pb-16 sm:px-8 lg:grid-cols-[1.1fr_1fr]">
        <div className="pointer-events-auto" ref={introRef}>
          <div
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-background/70 px-3 py-1 font-mono text-[12px] text-muted-foreground backdrop-blur"
            data-intro
            style={{ opacity: 0 }}
          >
            <span className="pulse-dot size-1.5 rounded-full bg-signal" />
            {profile.availability}
          </div>

          <p
            className="mb-3 font-mono text-muted-foreground text-sm"
            data-intro
            style={{ opacity: 0 }}
          >
            <span className="text-signal">~</span> $ whoami
          </p>

          <div data-intro style={{ opacity: 0 }}>
            <GlitchText
              accent="#a6f28b"
              as="h1"
              className="font-semibold text-5xl tracking-tight sm:text-6xl lg:text-7xl"
              intensity="subtle"
              text={profile.name}
              trigger="hover"
            />
          </div>

          <p
            className="mt-4 font-mono text-signal text-sm sm:text-base"
            data-intro
            style={{ opacity: 0 }}
          >
            {profile.role} · TypeScript · Node.js · React · Python
          </p>

          <p
            className="mt-6 max-w-xl text-balance text-lg text-zinc-300 leading-relaxed sm:text-xl"
            data-intro
            style={{ opacity: 0 }}
          >
            {profile.headline}
          </p>

          <div
            className="mt-9 flex flex-wrap items-center gap-3"
            data-intro
            style={{ opacity: 0 }}
          >
            <SlideTextButton
              animateIn={false}
              className="h-11 bg-signal text-primary-foreground hover:bg-signal/90 dark:bg-signal dark:text-primary-foreground dark:hover:bg-signal/90"
              href="#work"
              hoverText="./projects →"
              text="See my work"
            />
            <SlideTextButton
              animateIn={false}
              className="h-11"
              href="#contact"
              hoverText="say hello →"
              text="Get in touch"
              variant="ghost"
            />
          </div>

          <a
            className="group mt-4 inline-flex items-center gap-1.5 font-mono text-[13px] text-muted-foreground transition-colors hover:text-signal"
            data-intro
            href="#freelance"
            style={{ opacity: 0 }}
          >
            <span className="text-signal">→</span> need something built?{" "}
            <span className="text-foreground underline-offset-4 group-hover:text-signal group-hover:underline">
              hire me for a freelance project
            </span>
          </a>

          <div
            className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[12px] text-muted-foreground"
            data-intro
            style={{ opacity: 0 }}
          >
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-3.5" /> {profile.location}
            </span>
            <span suppressHydrationWarning>
              {clock} <span className="text-zinc-500">{profile.tzLabel}</span>
            </span>
          </div>
        </div>

        <div className="pointer-events-auto">
          <div
            className="overflow-hidden rounded-xl border border-border bg-card/85 shadow-[0_30px_80px_-30px_rgb(0_0_0/0.8)] backdrop-blur-md"
            ref={termRef}
          >
            <div className="flex items-center gap-2 border-border border-b px-4 py-2.5">
              <span className="size-2.5 rounded-full bg-[#ff7b72]/80" />
              <span className="size-2.5 rounded-full bg-warn/80" />
              <span className="size-2.5 rounded-full bg-signal/80" />
              <span className="ml-3 font-mono text-[11px] text-muted-foreground">
                vaishnavi@pune: ~
              </span>
            </div>
            <div className="space-y-1.5 p-5 font-mono text-[12.5px] leading-relaxed sm:text-[13px]">
              {bootLines.map((l) => (
                <div
                  className="flex gap-3"
                  data-line
                  key={l.text}
                  style={{ opacity: 0 }}
                >
                  {l.tag ? (
                    <span
                      className={
                        l.tag === "ok"
                          ? "shrink-0 text-signal"
                          : "shrink-0 text-warn"
                      }
                    >
                      [{l.tag === "ok" ? " ok " : " →  "}]
                    </span>
                  ) : null}
                  <span
                    className={
                      l.tag ? "text-zinc-300" : "text-foreground"
                    }
                  >
                    {l.text}
                  </span>
                </div>
              ))}
              <div className="pt-1 text-muted-foreground" data-line style={{ opacity: 0 }}>
                $ <span className="caret" />
              </div>
            </div>
            <div className="grid grid-cols-2 border-border border-t font-mono text-[11.5px]">
              <div className="border-border border-r px-4 py-3">
                <p className="text-muted-foreground">now</p>
                <p className="mt-0.5 text-foreground">Software Developer @ EzyEV</p>
              </div>
              <div className="px-4 py-3">
                <p className="text-muted-foreground">focus</p>
                <p className="mt-0.5 text-foreground">APIs · Full-stack · LLMs</p>
              </div>
            </div>
          </div>
          <a
            className="mt-4 inline-flex items-center gap-1.5 font-mono text-[12px] text-muted-foreground transition-colors hover:text-signal"
            href="#work"
          >
            scroll to deployments <ArrowDownRight className="size-3.5" />
          </a>
        </div>
      </div>
    </section>
  );
}
