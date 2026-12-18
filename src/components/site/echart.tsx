"use client";

import { BarChart, PieChart, RadarChart } from "echarts/charts";
import {
  GridComponent,
  RadarComponent,
  TooltipComponent,
} from "echarts/components";
import * as echarts from "echarts/core";
import { CanvasRenderer } from "echarts/renderers";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

echarts.use([
  BarChart,
  PieChart,
  RadarChart,
  GridComponent,
  RadarComponent,
  TooltipComponent,
  CanvasRenderer,
]);

export type EChartOption = echarts.EChartsCoreOption;

/**
 * Thin Apache ECharts wrapper. The chart is created only once it scrolls
 * into view, so its entry animation plays when the reader gets there.
 */
export function EChart({
  option,
  className,
  ariaLabel,
}: {
  option: EChartOption;
  className?: string;
  ariaLabel: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const chartRef = useRef<echarts.ECharts | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const init = () => {
      if (chartRef.current) return;
      const chart = echarts.init(el, null, { renderer: "canvas" });
      chart.setOption({ animation: !reduce, ...option });
      chartRef.current = chart;
    };

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          init();
          io.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    io.observe(el);

    const ro = new ResizeObserver(() => chartRef.current?.resize());
    ro.observe(el);

    return () => {
      io.disconnect();
      ro.disconnect();
      chartRef.current?.dispose();
      chartRef.current = null;
    };
  }, [option]);

  return (
    <div
      aria-label={ariaLabel}
      className={cn("h-64 w-full", className)}
      ref={ref}
      role="img"
    />
  );
}
