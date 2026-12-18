import { stats } from "@/lib/data";
import { Counter } from "./counter";

export function Stats() {
  return (
    <section aria-label="Highlights" className="border-border border-y bg-surface/60">
      <div className="mx-auto grid max-w-6xl grid-cols-2 px-5 sm:px-8 lg:grid-cols-4">
        {stats.map((s, i) => (
          <div
            className="border-border border-b px-1 py-8 odd:border-r sm:px-6 lg:border-r lg:border-b-0 lg:last:border-r-0 [&:nth-child(3)]:border-b-0 [&:nth-child(4)]:border-b-0"
            data-reveal
            data-reveal-delay={i * 90}
            key={s.label}
          >
            <Counter
              className="font-semibold text-4xl text-foreground tabular-nums tracking-tight sm:text-5xl"
              suffix={s.suffix}
              value={s.value}
            />
            <p className="mt-2 max-w-[22ch] text-muted-foreground text-sm leading-snug">
              {s.label}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
