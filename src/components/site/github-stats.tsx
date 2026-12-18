"use client";

import { ArrowUpRight, GitCommitHorizontal } from "lucide-react";
import { useMemo } from "react";
import type { GithubSummary } from "@/lib/github";
import { profile } from "@/lib/data";
import { categorical, chartColors, tooltipBase } from "./chart-theme";
import { Counter } from "./counter";
import { EChart, type EChartOption } from "./echart";
import { SectionHeading } from "./section-heading";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Whole days between two YYYY-MM-DD dates. */
function daysBetween(from: string, to: string) {
  const ms = Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`);
  return Math.max(0, Math.round(ms / 86_400_000));
}

export function GithubStats({ data }: { data: GithubSummary }) {
  const languages = useMemo(() => {
    const counts = new Map<string, number>();
    for (const r of data.repos) {
      const key = r.language ?? "Other";
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([name, value]) => ({ name, value }));
  }, [data.repos]);

  // New repositories per month, from the first repo to the latest push.
  const timeline = useMemo(() => {
    const created = data.repos.map((r) => r.created.slice(0, 7)).sort();
    if (created.length === 0) return { labels: [], values: [] };
    const latest = data.repos.map((r) => r.pushed.slice(0, 7)).sort().at(-1) ?? created.at(-1)!;
    const [sy, sm] = created[0].split("-").map(Number);
    const [ey, em] = latest.split("-").map(Number);
    const labels: string[] = [];
    const values: number[] = [];
    for (let y = sy, m = sm; y < ey || (y === ey && m <= em); m === 12 ? (y++, (m = 1)) : m++) {
      const key = `${y}-${String(m).padStart(2, "0")}`;
      labels.push(`${MONTHS[m - 1]} '${String(y).slice(2)}`);
      values.push(created.filter((c) => c === key).length);
    }
    return { labels, values };
  }, [data.repos]);

  const lastPush = data.repos.map((r) => r.pushed).sort().at(-1);
  const since = new Date(`${data.memberSince}T00:00:00Z`).getUTCFullYear();

  const donut = useMemo<EChartOption>(
    () => ({
      color: categorical,
      tooltip: { ...tooltipBase, trigger: "item", formatter: "{b}: {c} repos ({d}%)" },
      series: [
        {
          type: "pie",
          radius: ["58%", "82%"],
          center: ["50%", "50%"],
          padAngle: 2,
          itemStyle: { borderRadius: 4, borderColor: chartColors.surface, borderWidth: 2 },
          label: { show: false },
          emphasis: { scale: true, scaleSize: 5 },
          data: languages,
          animationType: "scale",
          animationEasing: "elasticOut",
          animationDuration: 1300,
        },
      ],
    }),
    [languages]
  );

  const bars = useMemo<EChartOption>(
    () => ({
      grid: { left: 8, right: 8, top: 16, bottom: 4, containLabel: true },
      tooltip: {
        ...tooltipBase,
        trigger: "axis",
        axisPointer: { type: "shadow", shadowStyle: { color: "rgba(255,255,255,0.03)" } },
        formatter: (p: { name: string; value: number }[]) =>
          `${p[0].name}<br/>${p[0].value} new repo${p[0].value === 1 ? "" : "s"}`,
      },
      xAxis: {
        type: "category",
        data: timeline.labels,
        axisTick: { show: false },
        axisLine: { lineStyle: { color: chartColors.grid } },
        axisLabel: {
          color: chartColors.axis,
          fontSize: 10,
          fontFamily: "var(--font-jetbrains), monospace",
          interval: "auto",
        },
      },
      yAxis: {
        type: "value",
        minInterval: 1,
        splitLine: { lineStyle: { color: chartColors.grid, type: "dashed" } },
        axisLabel: { color: chartColors.axis, fontSize: 10 },
      },
      series: [
        {
          type: "bar",
          data: timeline.values,
          barMaxWidth: 14,
          itemStyle: { color: chartColors.signal, borderRadius: [3, 3, 0, 0] },
          emphasis: { itemStyle: { color: "#c8ffb3" } },
          animationDelay: (i: number) => i * 35,
          animationDuration: 700,
        },
      ],
    }),
    [timeline]
  );

  const tiles = [
    { label: "public repos", value: data.publicRepos },
    { label: "languages used", value: languages.filter((l) => l.name !== "Other").length },
    { label: `on GitHub since ${since}`, value: Number(data.fetchedAt.slice(0, 4)) - since, suffix: " yrs" },
    {
      label: "days since last push",
      value: lastPush ? daysBetween(lastPush, data.fetchedAt) : 0,
      suffix: "d",
    },
  ];

  return (
    <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8" id="github">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <SectionHeading
          className="mb-0"
          intro="Pulled from the GitHub API and refreshed hourly."
          path="github"
          title="Activity, live"
        />
        <a
          className="inline-flex items-center gap-1.5 font-mono text-[13px] text-muted-foreground hover:text-signal"
          data-reveal
          href={profile.links.github}
          rel="noopener noreferrer"
          target="_blank"
        >
          @{profile.githubUser} <ArrowUpRight className="size-3.5" />
        </a>
      </div>

      <div className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border lg:grid-cols-4">
        {tiles.map((t, i) => (
          <div className="bg-card px-5 py-5" data-reveal data-reveal-delay={i * 70} key={t.label}>
            <Counter
              className="font-semibold text-3xl tabular-nums tracking-tight"
              suffix={t.suffix}
              value={t.value}
            />
            <p className="mt-1 font-mono text-[11.5px] text-muted-foreground">{t.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_1.6fr]">
        <div className="rounded-xl border border-border bg-card p-5" data-reveal>
          <p className="font-mono text-[12px] text-muted-foreground">languages · by repo</p>
          <div className="relative">
            <EChart
              ariaLabel={`Languages by repository: ${languages
                .map((l) => `${l.name} ${l.value}`)
                .join(", ")}`}
              className="h-56"
              option={donut}
            />
            <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
              <div>
                <p className="font-semibold text-2xl">{data.repos.length}</p>
                <p className="font-mono text-[10.5px] text-muted-foreground">repos</p>
              </div>
            </div>
          </div>
          <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1.5">
            {languages.map((l, i) => (
              <li className="flex items-center gap-2 font-mono text-[12px]" key={l.name}>
                <span
                  className="size-2 rounded-sm"
                  style={{ background: categorical[i % categorical.length] }}
                />
                <span className="text-zinc-300">{l.name}</span>
                <span className="ml-auto text-muted-foreground tabular-nums">{l.value}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col rounded-xl border border-border bg-card p-5" data-reveal data-reveal-delay={100}>
          <p className="font-mono text-[12px] text-muted-foreground">new repositories · per month</p>
          <EChart
            ariaLabel="Bar chart of new repositories created per month"
            className="h-52"
            option={bars}
          />
          <div className="mt-4 border-border border-t pt-4">
            <p className="mb-2 font-mono text-[12px] text-muted-foreground">recent pushes</p>
            <ul className="space-y-1.5">
              {data.repos.slice(0, 4).map((r) => (
                <li key={r.name}>
                  <a
                    className="group flex items-center gap-3 font-mono text-[12.5px]"
                    href={r.url}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    <GitCommitHorizontal className="size-3.5 shrink-0 text-signal" />
                    <span className="truncate text-zinc-200 group-hover:text-signal">{r.name}</span>
                    <span className="ml-auto shrink-0 text-zinc-500">{r.pushed}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      {!data.live ? (
        <p className="mt-3 font-mono text-[11px] text-zinc-500">
          GitHub API unavailable right now; showing snapshot from {data.fetchedAt}.
        </p>
      ) : null}
    </section>
  );
}
