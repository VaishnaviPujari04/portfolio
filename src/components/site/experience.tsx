import { experience } from "@/lib/data";
import { cn } from "@/lib/utils";
import { Chip, SectionHeading } from "./section-heading";

/** Short, stable pseudo-hash so each entry reads like a commit. */
function hashOf(s: string) {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return (h >>> 0).toString(16).padStart(8, "0").slice(0, 7);
}

export function Experience() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8" id="experience">
      <SectionHeading
        intro="From revenue analytics to EV-platform backends: where I've worked and what I shipped."
        path="experience"
        title="git log --career"
      />

      <ol className="relative">
        {experience.map((job, i) => (
          <li
            className="relative grid gap-4 pb-12 pl-8 last:pb-0 md:grid-cols-[200px_1fr] md:gap-10 md:pl-0"
            data-reveal
            data-reveal-delay={i * 60}
            key={job.company + job.role}
          >
            {/* rail */}
            <span
              aria-hidden="true"
              className="absolute top-2 bottom-0 left-[5px] w-px bg-border md:left-[211px] [li:last-child>&]:hidden"
            />
            <span
              aria-hidden="true"
              className={cn(
                "absolute top-1.5 left-0 size-[11px] rounded-full border-2 md:left-[206px]",
                job.current
                  ? "pulse-dot border-signal bg-signal"
                  : "border-zinc-600 bg-background"
              )}
            />

            <div className="font-mono text-[12px] md:pt-0.5 md:text-right">
              <p className="text-warn">commit {hashOf(job.company + job.period)}</p>
              <p className="mt-1 text-muted-foreground">{job.period}</p>
              {job.current ? (
                <p className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-signal/30 bg-signal/10 px-2 py-0.5 text-[11px] text-signal">
                  HEAD → current
                </p>
              ) : null}
            </div>

            <div className="md:pl-10">
              <h3 className="font-semibold text-lg tracking-tight">
                {job.role}
                <span className="text-muted-foreground"> @ {job.company}</span>
              </h3>
              {job.place ? (
                <p className="mt-0.5 font-mono text-[12px] text-zinc-500">
                  {job.place}
                </p>
              ) : null}
              <ul className="mt-4 space-y-2.5">
                {job.points.map((p) => (
                  <li
                    className="flex gap-3 text-[15px] text-zinc-300 leading-relaxed"
                    key={p}
                  >
                    <span aria-hidden="true" className="mt-[3px] font-mono text-signal text-xs">
                      +
                    </span>
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {job.tags.map((t) => (
                  <Chip key={t}>{t}</Chip>
                ))}
              </div>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
