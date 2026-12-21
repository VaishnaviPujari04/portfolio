import { GraduationCap } from "lucide-react";
import { education, profile } from "@/lib/data";
import { SectionHeading } from "./section-heading";

export function About() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8" id="about">
      <SectionHeading path="about" title="Operator profile" />

      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <div className="rounded-xl border border-border bg-card p-6" data-reveal>
          <p className="font-mono text-[12px] text-muted-foreground">$ cat about.md</p>
          <p className="mt-4 text-[15.5px] text-zinc-300 leading-relaxed">{profile.summary}</p>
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

        <div className="rounded-xl border border-border bg-card p-6" data-reveal data-reveal-delay={100}>
          <p className="flex items-center gap-2 font-mono text-[12px] text-muted-foreground">
            <GraduationCap className="size-4" /> education
          </p>
          <ol className="mt-4 space-y-5">
            {education.map((e) => (
              <li className="border-border border-l-2 pl-4" key={e.degree}>
                <p className="font-medium">{e.degree}</p>
                <p className="text-muted-foreground text-sm">{e.school}</p>
                <p className="mt-1 font-mono text-[12px] text-zinc-500">{e.period}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
