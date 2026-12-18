"use client";

import { useMemo } from "react";
import { skillGroups, skillRadar } from "@/lib/data";
import { chartColors, tooltipBase } from "./chart-theme";
import { EChart, type EChartOption } from "./echart";
import { Chip, SectionHeading } from "./section-heading";

export function Skills() {
  const radar = useMemo<EChartOption>(
    () => ({
      tooltip: { ...tooltipBase, trigger: "item" },
      radar: {
        indicator: skillRadar.map((s) => ({ name: s.area, max: 100 })),
        radius: "55%",
        center: ["50%", "54%"],
        splitNumber: 4,
        axisName: {
          color: chartColors.text,
          fontFamily: "var(--font-jetbrains), monospace",
          fontSize: 11,
        },
        splitLine: { lineStyle: { color: chartColors.grid } },
        splitArea: {
          areaStyle: { color: ["transparent", "rgba(255,255,255,0.015)"] },
        },
        axisLine: { lineStyle: { color: chartColors.grid } },
      },
      series: [
        {
          type: "radar",
          name: "Comfort level",
          symbol: "circle",
          symbolSize: 5,
          data: [
            {
              value: skillRadar.map((s) => s.value),
              name: "Comfort level",
              lineStyle: { color: chartColors.signal, width: 2 },
              itemStyle: { color: chartColors.signal },
              areaStyle: { color: "rgba(166,242,139,0.16)" },
            },
          ],
          animationDuration: 1400,
          animationEasing: "cubicOut",
        },
      ],
    }),
    []
  );

  return (
    <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8" id="stack">
      <SectionHeading
        intro="The languages, frameworks and tools I reach for, grouped the way I use them."
        path="stack"
        title="Loaded modules"
      />

      <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr]">
        <div className="overflow-hidden rounded-xl border border-border bg-card" data-reveal>
          <div className="flex items-center justify-between border-border border-b px-5 py-3 font-mono text-[12px] text-muted-foreground">
            <span>$ modules --list</span>
            <span className="text-signal">{skillGroups.length} groups loaded</span>
          </div>
          <ul className="divide-y divide-border">
            {skillGroups.map((g, i) => (
              <li
                className="grid gap-3 px-5 py-4 sm:grid-cols-[140px_1fr_auto] sm:items-center"
                data-reveal
                data-reveal-delay={i * 60}
                key={g.label}
              >
                <span className="font-mono text-[13px] text-foreground">
                  {g.label}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {g.items.map((s) => (
                    <Chip className="text-zinc-300" key={s}>
                      {s}
                    </Chip>
                  ))}
                </div>
                <span className="hidden font-mono text-[11px] text-signal sm:block">
                  ● loaded
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col rounded-xl border border-border bg-card" data-reveal data-reveal-delay={120}>
          <div className="flex items-center justify-between border-border border-b px-5 py-3 font-mono text-[12px] text-muted-foreground">
            <span>$ skills --radar</span>
            <span>self-assessed</span>
          </div>
          <EChart
            ariaLabel={`Radar chart of skill areas: ${skillRadar
              .map((s) => `${s.area} ${s.value}`)
              .join(", ")}`}
            className="h-auto min-h-[340px] flex-1"
            option={radar}
          />
        </div>
      </div>
    </section>
  );
}
