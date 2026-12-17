"use client";

import { useEffect, useRef } from "react";
import * as echarts from "echarts";

const THEME = "geointel";
let registered = false;

/** Canvas can't resolve CSS vars, so read the real next/font family names. */
export function chartFont(which: "display" | "mono"): string {
  const fallback = which === "mono" ? "monospace" : "sans-serif";
  if (typeof document === "undefined") return fallback;
  const name = which === "display" ? "--font-display-face" : "--font-ibm-plex-mono";
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v ? `${v}, ${fallback}` : fallback;
}

function ensureTheme() {
  if (registered) return;
  registered = true;
  echarts.registerTheme(THEME, {
    backgroundColor: "transparent",
    textStyle: { fontFamily: chartFont("mono"), color: "#8C9EAF" },
    tooltip: {
      backgroundColor: "#0A121B",
      borderColor: "#2A4054",
      borderWidth: 1,
      padding: [8, 10],
      textStyle: { color: "#E7EEF5", fontSize: 11, fontFamily: chartFont("mono") },
      extraCssText: "border-radius:4px;box-shadow:0 12px 32px -8px rgba(0,0,0,.7);",
    },
    categoryAxis: {
      axisLine: { lineStyle: { color: "#1B2A38" } },
      axisTick: { show: false },
      axisLabel: { color: "#6F8296", fontSize: 10 },
      splitLine: { show: false },
    },
    valueAxis: {
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: "#6F8296", fontSize: 10 },
      splitLine: { lineStyle: { color: "#1B2A38", type: [2, 4] } },
    },
    legend: { textStyle: { color: "#8C9EAF", fontSize: 11 } },
  });
}

export function EChartsBox({
  option,
  className = "h-56 w-full",
}: {
  option: echarts.EChartsCoreOption;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const chartRef = useRef<echarts.ECharts | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    ensureTheme();
    const chart = echarts.init(el, THEME);
    chartRef.current = chart;
    chart.setOption(option);

    const observer = new ResizeObserver(() => {
      chart.resize();
    });
    observer.observe(el);

    return () => {
      observer.disconnect();
      chart.dispose();
      chartRef.current = null;
    };
  }, [option]);

  return <div ref={containerRef} className={className} />;
}
