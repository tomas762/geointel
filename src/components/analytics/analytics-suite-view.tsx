"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { BarChart3, Globe2, TrendingUp, Info } from "lucide-react";
import type * as echarts from "echarts";
import { Link } from "@/i18n/navigation";
import { KpiCard } from "@/components/data/kpi-card";
import { ChartContainer } from "@/components/data/chart-container";
import { EChartsBox } from "@/components/charts/echarts-box";
import { Badge } from "@/components/ui/badge";
import {
  bucketEventsByGranularity,
  groupEventsByContinent,
  inferContinentRough,
  type AnalyticsEventInput,
  type Granularity,
  type SourceCoverage,
} from "@/lib/analytics/time-buckets";

export function AnalyticsSuiteView({
  tab,
  events,
  coverage,
}: {
  tab: "global" | "regions" | "trends";
  events: AnalyticsEventInput[];
  coverage: SourceCoverage[];
}) {
  const tNav = useTranslations("nav");
  const [granularity, setGranularity] = useState<Granularity>("day");
  const [selectedContinent, setSelectedContinent] = useState<string>("All");

  const filteredEvents = useMemo(() => {
    if (tab !== "regions" || selectedContinent === "All") return events;
    return events.filter(
      (e) => inferContinentRough(e.lat, e.lon) === selectedContinent
    );
  }, [events, tab, selectedContinent]);

  const buckets = useMemo(
    () => bucketEventsByGranularity(filteredEvents, granularity),
    [filteredEvents, granularity]
  );

  const byContinent = useMemo(
    () => groupEventsByContinent(events),
    [events]
  );

  const counts = useMemo(() => {
    let eq = 0,
      wf = 0,
      vol = 0,
      st = 0;
    for (const e of filteredEvents) {
      if (e.eventType === "earthquake") eq++;
      else if (e.eventType === "wildfire") wf++;
      else if (e.eventType === "volcano") vol++;
      else if (e.eventType === "storm") st++;
    }
    return { eq, wf, vol, st };
  }, [filteredEvents]);

  const trendOption = useMemo<echarts.EChartsCoreOption>(
    () => ({
      backgroundColor: "transparent",
      tooltip: { trigger: "axis" },
      grid: { left: 40, right: 12, top: 16, bottom: 28 },
      xAxis: {
        type: "category",
        data: buckets.map((b) => b.bucket),
        axisLine: { lineStyle: { color: "#1B2A38" } },
        axisLabel: { color: "#8C9EAF", fontSize: 10 },
      },
      yAxis: {
        type: "value",
        splitLine: { lineStyle: { color: "#1B2A38", type: "dashed" } },
        axisLabel: { color: "#8C9EAF", fontSize: 10 },
      },
      series: [
        {
          name: "Earthquakes",
          type: "line",
          smooth: true,
          data: buckets.map((b) => b.earthquake),
          lineStyle: { color: "#FF5252", width: 2 },
        },
        {
          name: "Wildfires",
          type: "line",
          smooth: true,
          data: buckets.map((b) => b.wildfire),
          lineStyle: { color: "#FF8A24", width: 2 },
        },
        {
          name: "Storms",
          type: "line",
          smooth: true,
          data: buckets.map((b) => b.storm),
          lineStyle: { color: "#299BFF", width: 2 },
        },
        {
          name: "Volcanoes",
          type: "line",
          smooth: true,
          data: buckets.map((b) => b.volcano),
          lineStyle: { color: "#A855F7", width: 2 },
        },
      ],
    }),
    [buckets]
  );

  const continentBarOption = useMemo<echarts.EChartsCoreOption>(
    () => ({
      backgroundColor: "transparent",
      tooltip: { trigger: "axis" },
      grid: { left: 95, right: 16, top: 12, bottom: 24 },
      xAxis: {
        type: "value",
        splitLine: { lineStyle: { color: "#1B2A38", type: "dashed" } },
        axisLabel: { color: "#8C9EAF", fontSize: 10 },
      },
      yAxis: {
        type: "category",
        data: byContinent.map((c) => c.continent),
        axisLine: { lineStyle: { color: "#1B2A38" } },
        axisLabel: { color: "#E7EEF5", fontSize: 11 },
      },
      series: [
        {
          type: "bar",
          data: byContinent.map((c) => c.count),
          itemStyle: { color: "#00D4E8", borderRadius: [0, 4, 4, 0] },
        },
      ],
    }),
    [byContinent]
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="display text-[30px] leading-tight font-semibold text-[#E7EEF5]">
            {tab === "regions"
              ? tNav("analyticsRegions")
              : tab === "trends"
                ? tNav("analyticsTrends")
                : tNav("analytics")}
          </h1>
          <p className="text-xs text-[#8C9EAF]">
            UTC aggregations &amp; explicit per-source historical coverage
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <nav
            aria-label="Analytics sections"
            className="inline-flex rounded-[5px] border border-[#1B2A38] bg-[#0A121B] p-0.5 text-xs"
          >
            <Link
              href="/analytics"
              className={`rounded-[4px] px-3 py-1 ${
                tab === "global" ? "bg-[#101B28] text-[#00D4E8]" : "text-[#8C9EAF]"
              }`}
            >
              Global
            </Link>
            <Link
              href="/analytics/regions"
              className={`rounded-[4px] px-3 py-1 ${
                tab === "regions" ? "bg-[#101B28] text-[#00D4E8]" : "text-[#8C9EAF]"
              }`}
            >
              Regions
            </Link>
            <Link
              href="/analytics/trends"
              className={`rounded-[4px] px-3 py-1 ${
                tab === "trends" ? "bg-[#101B28] text-[#00D4E8]" : "text-[#8C9EAF]"
              }`}
            >
              Trends
            </Link>
          </nav>

          <div className="inline-flex rounded-[5px] border border-[#1B2A38] bg-[#0A121B] p-0.5 font-mono text-xs">
            {(["day", "week", "month"] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGranularity(g)}
                className={`rounded-[4px] px-2.5 py-1 capitalize cursor-pointer ${
                  granularity === g
                    ? "bg-[#101B28] text-[#00D4E8]"
                    : "text-[#8C9EAF]"
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Explicit Historical Coverage Banner */}
      <div className="flex items-start gap-2.5 rounded-[5px] border border-[#1B2A38] bg-[#0A121B] px-4 py-2.5 text-xs text-[#8C9EAF]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#00D4E8]" />
        <div>
          <strong className="text-[#E7EEF5]">Historical Coverage:</strong>{" "}
          {coverage.length === 0
            ? "No events loaded."
            : coverage
                .map(
                  (c) =>
                    `${c.source.toUpperCase()} (${c.count} events: ${c.earliestAt.slice(
                      0,
                      10
                    )} → ${c.latestAt.slice(0, 10)})`
                )
                .join(" · ")}
        </div>
      </div>

      {tab === "regions" ? (
        <div className="flex flex-wrap items-center gap-2">
          {["All", ...byContinent.map((c) => c.continent)].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setSelectedContinent(c)}
              className={`rounded-[4px] border px-3 py-1 text-xs cursor-pointer ${
                selectedContinent === c
                  ? "border-[#00D4E8] bg-[#00D4E8]/15 text-[#00D4E8]"
                  : "border-[#1B2A38] bg-[#0A121B] text-[#8C9EAF]"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      ) : null}

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Total Events"
          value={filteredEvents.length}
          icon={<BarChart3 className="h-4 w-4" />}
        />
        <KpiCard
          label="Earthquakes"
          value={counts.eq}
          icon={<TrendingUp className="h-4 w-4" />}
          accentColor="#FF5252"
        />
        <KpiCard
          label="Wildfires"
          value={counts.wf}
          icon={<Globe2 className="h-4 w-4" />}
          accentColor="#FF8A24"
        />
        <KpiCard
          label="Storms + Volcanoes"
          value={counts.st + counts.vol}
          icon={<Globe2 className="h-4 w-4" />}
          accentColor="#299BFF"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ChartContainer
            title={`Event Trend (${granularity} UTC buckets)`}
            coverageNote="Buckets anchored in UTC; partial current period."
          >
            <EChartsBox option={trendOption} className="h-64 w-full" />
          </ChartContainer>
        </div>

        <div className="lg:col-span-5">
          <ChartContainer title="Distribution by Continent">
            <EChartsBox option={continentBarOption} className="h-64 w-full" />
          </ChartContainer>
        </div>
      </div>

      {/* Per-source coverage breakdown */}
      <ChartContainer title="Per-Source Coverage Breakdown">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {coverage.map((c) => (
            <div
              key={c.source}
              className="rounded-[5px] border border-[#1B2A38] bg-[#101B28]/40 p-3 text-xs"
            >
              <div className="flex items-center justify-between">
                <Badge tone="primary">{c.source.toUpperCase()}</Badge>
                <span className="font-mono text-[#E7EEF5]">{c.count} events</span>
              </div>
              <div className="mt-2 font-mono text-[11px] text-[#8C9EAF]">
                {c.earliestAt.slice(0, 10)} → {c.latestAt.slice(0, 10)}
              </div>
            </div>
          ))}
        </div>
      </ChartContainer>
    </div>
  );
}
