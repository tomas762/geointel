"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import {
  Activity,
  Flame,
  Mountain,
  CloudLightning,
  Layers,
  Globe,
  Map,
  Database,
} from "lucide-react";
import type * as echarts from "echarts";
import { Link, useRouter } from "@/i18n/navigation";
import { KpiCard } from "@/components/data/kpi-card";
import { DataTable, type ColumnDef } from "@/components/data/data-table";
import { ChartContainer } from "@/components/data/chart-container";
import { Badge } from "@/components/ui/badge";
import { EmptyState, Skeleton } from "@/components/feedback/states";
import { EChartsBox, chartFont } from "@/components/charts/echarts-box";
import { LAND_PATH } from "@/lib/geo/land-path";
import type {
  DashboardEventRow,
  DashboardStats,
} from "@/server/services/dashboard";

export interface DashboardPayload {
  stats: DashboardStats;
  sourcesHealth: Array<{
    source: string;
    status: string;
    lastSuccessAt: string | Date | null;
    lastLatencyMs: number | null;
  }>;
  dbAvailable: boolean;
}

const EVENT_COLORS: Record<string, string> = {
  earthquake: "#FF5252",
  wildfire: "#FF8A24",
  volcano: "#A855F7",
  storm: "#299BFF",
  other: "#8C9EAF",
};

function projectLonLat(lon: number, lat: number) {
  const x = ((lon + 180) / 360) * 720;
  const y = ((90 - lat) / 180) * 320;
  return { x, y };
}

function areaFill(color: string) {
  return {
    color: {
      type: "linear",
      x: 0,
      y: 0,
      x2: 0,
      y2: 1,
      colorStops: [
        { offset: 0, color: `${color}55` },
        { offset: 1, color: `${color}00` },
      ],
    },
  };
}

const MAP_TICKS_X = [-120, -60, 0, 60, 120];
const MAP_TICKS_Y = [-60, -30, 0, 30, 60];

export function DashboardView({
  initialData,
}: {
  initialData: DashboardPayload;
}) {
  const t = useTranslations("dashboard");
  const tNav = useTranslations("nav");
  const tFresh = useTranslations("freshness");
  const router = useRouter();
  const [windowKey, setWindowKey] = useState<"24h" | "7d" | "30d" | "90d">("24h");

  const { data, isFetching } = useQuery<DashboardPayload>({
    queryKey: ["dashboard", windowKey],
    queryFn: async () => {
      const res = await fetch(`/api/dashboard?window=${windowKey}`);
      const json = (await res.json()) as { data: DashboardPayload };
      return json.data;
    },
    initialData: windowKey === "24h" ? initialData : undefined,
  });

  const payload = data ?? initialData;
  const { stats, sourcesHealth } = payload;

  const donutOption = useMemo<echarts.EChartsCoreOption>(() => {
    const c = stats.countsByType;
    const total = c.earthquake + c.wildfire + c.storm + c.volcano + c.other;
    return {
      tooltip: { trigger: "item" },
      title: {
        text: total.toLocaleString("en-US"),
        subtext: t("totalEvents"),
        left: "center",
        top: "36%",
        itemGap: 4,
        textStyle: {
          color: "#E7EEF5",
          fontSize: 28,
          fontWeight: 600,
          fontFamily: chartFont("display"),
        },
        subtextStyle: { color: "#6F8296", fontSize: 10, fontFamily: chartFont("mono") },
      },
      series: [
        {
          type: "pie",
          radius: ["62%", "80%"],
          padAngle: 2,
          itemStyle: { borderRadius: 2 },
          label: { show: false },
          emphasis: { scaleSize: 4 },
          data: [
            { value: c.earthquake, name: t("earthquakes"), itemStyle: { color: "#FF5252" } },
            { value: c.wildfire, name: t("wildfires"), itemStyle: { color: "#FF8A24" } },
            { value: c.storm, name: t("storms"), itemStyle: { color: "#299BFF" } },
            { value: c.volcano, name: t("volcanoes"), itemStyle: { color: "#A855F7" } },
            { value: c.other, name: "Other", itemStyle: { color: "#4A5C6D" } },
          ],
        },
      ],
    };
  }, [stats.countsByType, t]);

  const activityOption = useMemo<echarts.EChartsCoreOption>(() => {
    const series = [
      { name: t("earthquakes"), key: "earthquake", color: "#FF5252" },
      { name: t("wildfires"), key: "wildfire", color: "#FF8A24" },
      { name: t("storms"), key: "storm", color: "#299BFF" },
    ] as const;
    return {
      tooltip: { trigger: "axis" },
      grid: { left: 30, right: 8, top: 12, bottom: 22 },
      xAxis: {
        type: "category",
        boundaryGap: false,
        data: stats.activity24h.map((b) => b.hourLabel),
      },
      yAxis: { type: "value" },
      series: series.map((s) => ({
        name: s.name,
        type: "line",
        smooth: 0.35,
        showSymbol: false,
        data: stats.activity24h.map((b) => b[s.key]),
        lineStyle: { color: s.color, width: 1.75 },
        itemStyle: { color: s.color },
        areaStyle: areaFill(s.color),
        emphasis: { focus: "series" },
      })),
    };
  }, [stats.activity24h, t]);

  const columns: ColumnDef<DashboardEventRow>[] = [
    {
      key: "time",
      header: t("colTime"),
      cell: (r) => (
        <span className="tabular font-mono text-xs text-[#8C9EAF]">
          {new Date(r.occurredAt).toISOString().slice(11, 16)}
        </span>
      ),
    },
    {
      key: "type",
      header: t("colType"),
      cell: (r) => {
        const tone =
          r.eventType === "earthquake"
            ? "earthquake"
            : r.eventType === "wildfire"
              ? "wildfire"
              : r.eventType === "volcano"
                ? "volcano"
                : r.eventType === "storm"
                  ? "storm"
                  : "neutral";
        return <Badge tone={tone}>{r.eventType}</Badge>;
      },
    },
    {
      key: "title",
      header: t("colTitle"),
      cell: (r) => <span className="line-clamp-1 text-[13px]">{r.title}</span>,
    },
    {
      key: "metric",
      header: t("colMetric"),
      className: "text-right",
      cell: (r) => (
        <span className="tabular font-mono text-xs text-[#E7EEF5]">
          {typeof r.mag === "number" ? `M ${r.mag.toFixed(1)}` : "—"}
        </span>
      ),
    },
  ];

  const deltaStr =
    stats.deltaPct !== null
      ? `${stats.deltaPct > 0 ? "+" : ""}${stats.deltaPct}%`
      : undefined;

  const maxRegion = Math.max(1, ...stats.topRegions.map((r) => r.count));

  return (
    <div className="space-y-6">
      <div className="rise flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow text-[#00D4E8]">{tNav("overview")} · UTC</p>
          <h1 className="display mt-1.5 text-[34px] leading-none font-semibold text-[#E7EEF5] sm:text-[40px]">
            {t("title")}
          </h1>
          <p className="mt-2 max-w-xl text-[13px] text-[#8C9EAF]">{t("subtitle")}</p>
        </div>
        <div
          role="group"
          className="inline-flex rounded-[5px] border border-[#1B2A38] bg-[#0A121B] p-0.5"
        >
          {(["24h", "7d", "30d", "90d"] as const).map((w) => (
            <button
              key={w}
              type="button"
              aria-pressed={windowKey === w}
              onClick={() => setWindowKey(w)}
              className={`rounded-[3px] px-3.5 py-1.5 font-mono text-xs transition-colors duration-150 cursor-pointer ${
                windowKey === w
                  ? "bg-[#00D4E8] font-semibold text-[#05090F]"
                  : "text-[#8C9EAF] hover:text-[#E7EEF5]"
              }`}
            >
              {w}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <KpiCard
          index={0}
          label={t("totalEvents")}
          value={stats.totalEvents}
          delta={deltaStr}
          deltaTone={
            stats.deltaPct && stats.deltaPct > 0
              ? "positive"
              : stats.deltaPct && stats.deltaPct < 0
                ? "negative"
                : "neutral"
          }
          icon={<Layers className="h-4 w-4" />}
        />
        <KpiCard
          index={1}
          label={t("earthquakes")}
          value={stats.countsByType.earthquake}
          icon={<Activity className="h-4 w-4" />}
          accentColor="#FF5252"
        />
        <KpiCard
          index={2}
          label={t("wildfires")}
          value={stats.countsByType.wildfire}
          icon={<Flame className="h-4 w-4" />}
          accentColor="#FF8A24"
        />
        <KpiCard
          index={3}
          label={t("storms")}
          value={stats.countsByType.storm}
          icon={<CloudLightning className="h-4 w-4" />}
          accentColor="#299BFF"
        />
        <KpiCard
          index={4}
          label={t("volcanoes")}
          value={stats.countsByType.volcano}
          icon={<Mountain className="h-4 w-4" />}
          accentColor="#A855F7"
        />
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="space-y-4 xl:col-span-8">
          <ChartContainer
            title={t("mapTitle")}
            actions={
              <>
                <Link
                  href="/map"
                  className="inline-flex h-7 items-center gap-1.5 rounded-[4px] border border-[#1B2A38] bg-[#101B28] px-2.5 text-xs text-[#E7EEF5] transition-colors hover:border-[#00D4E8]/60"
                >
                  <Map className="h-3.5 w-3.5 text-[#00D4E8]" />
                  {t("openFullMap")}
                </Link>
                <Link
                  href="/globe"
                  className="inline-flex h-7 items-center gap-1.5 rounded-[4px] border border-[#1B2A38] bg-[#101B28] px-2.5 text-xs text-[#E7EEF5] transition-colors hover:border-[#00D4E8]/60"
                >
                  <Globe className="h-3.5 w-3.5 text-[#00D4E8]" />
                  {t("openGlobe")}
                </Link>
              </>
            }
          >
            {isFetching ? (
              <Skeleton className="h-72 w-full" />
            ) : (
              <div className="relative overflow-hidden rounded-[4px] border border-[#1B2A38] bg-[radial-gradient(ellipse_at_50%_40%,#0B1827,#05090F_75%)]">
                <svg
                  viewBox="0 0 720 320"
                  className="h-72 w-full"
                  role="img"
                  aria-label={t("mapTitle")}
                >
                  <defs>
                    <filter id="glow" x="-100%" y="-100%" width="300%" height="300%">
                      <feGaussianBlur stdDeviation="1.8" />
                    </filter>
                  </defs>
                  {MAP_TICKS_X.map((lon) => {
                    const { x } = projectLonLat(lon, 0);
                    return (
                      <line key={lon} x1={x} y1={0} x2={x} y2={320} stroke="#1B2A38" strokeWidth="0.5" strokeDasharray="2 4" />
                    );
                  })}
                  {MAP_TICKS_Y.map((lat) => {
                    const { y } = projectLonLat(0, lat);
                    return (
                      <line key={lat} x1={0} y1={y} x2={720} y2={y} stroke="#1B2A38" strokeWidth="0.5" strokeDasharray="2 4" />
                    );
                  })}
                  <path d={LAND_PATH} fill="#0F1D2B" stroke="#24394D" strokeWidth="0.5" />
                  {stats.mapPoints.map((pt) => {
                    const { x, y } = projectLonLat(pt.lon, pt.lat);
                    const color = EVENT_COLORS[pt.eventType] ?? "#8C9EAF";
                    const r = pt.mag && pt.mag >= 5 ? 3.4 : 1.8;
                    return (
                      <g key={pt.id}>
                        <circle cx={x} cy={y} r={r * 1.7} fill={color} fillOpacity={0.4} filter="url(#glow)" />
                        <circle cx={x} cy={y} r={r} fill={color}>
                          <title>{pt.title}</title>
                        </circle>
                      </g>
                    );
                  })}
                </svg>
              </div>
            )}
          </ChartContainer>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="mb-2.5 flex items-center justify-between">
                <h2 className="display text-[15px] font-semibold text-[#E7EEF5]">
                  {t("recentEvents")}
                </h2>
                <Link
                  href="/events"
                  className="group font-mono text-[11px] uppercase tracking-[0.12em] text-[#00D4E8]"
                >
                  {t("viewAll")}{" "}
                  <span className="inline-block transition-transform duration-150 group-hover:translate-x-0.5">→</span>
                </Link>
              </div>
              {stats.recentEvents.length === 0 ? (
                <EmptyState />
              ) : (
                <DataTable
                  columns={columns}
                  data={stats.recentEvents}
                  getRowKey={(r) => String(r.id)}
                  onRowClick={(r) => router.push(`/events/${r.id}`)}
                />
              )}
            </div>

            <div className="lg:col-span-5">
              <ChartContainer title={t("eventsByType")}>
                <EChartsBox option={donutOption} className="h-56 w-full" />
              </ChartContainer>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-4 xl:col-span-4">
          <ChartContainer title={t("dataSources")}>
            {sourcesHealth.length === 0 ? (
              <div className="flex items-center gap-2 py-2 text-xs text-[#8C9EAF]">
                <Database className="h-4 w-4 text-[#00D4E8]" />
                <span>{t("noMeasurements")}</span>
              </div>
            ) : (
              <ul className="divide-y divide-[#1B2A38]/70">
                {sourcesHealth.map((s) => (
                  <li
                    key={s.source}
                    className="flex items-center justify-between py-2.5 text-xs first:pt-0 last:pb-0"
                  >
                    <span className="font-mono uppercase tracking-[0.12em] text-[#E7EEF5]">
                      {s.source}
                    </span>
                    <div className="flex items-center gap-2.5">
                      {s.lastLatencyMs !== null ? (
                        <span className="tabular font-mono text-[11px] text-[#6F8296]">
                          {s.lastLatencyMs}ms
                        </span>
                      ) : null}
                      <Badge
                        tone={
                          s.status === "recent"
                            ? "success"
                            : s.status === "stale"
                              ? "stale"
                              : "neutral"
                        }
                      >
                        {tFresh(
                          s.status === "recent" ||
                            s.status === "cached" ||
                            s.status === "stale" ||
                            s.status === "unavailable" ||
                            s.status === "unconfigured"
                            ? s.status
                            : "unavailable"
                        )}
                      </Badge>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </ChartContainer>

          <ChartContainer
            title={t("activity24h")}
            coverageNote={t("coverage24h")}
          >
            <EChartsBox option={activityOption} className="h-48 w-full" />
          </ChartContainer>

          <ChartContainer title={t("topRegions")}>
            {stats.topRegions.length === 0 ? (
              <p className="text-xs text-[#8C9EAF]">{t("noRegions")}</p>
            ) : (
              <ul className="space-y-3">
                {stats.topRegions.map((reg, i) => (
                  <li key={reg.regionCode} className="text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[#E7EEF5]">
                        <span className="mr-2 text-[#6F8296]">{String(i + 1).padStart(2, "0")}</span>
                        {reg.regionCode}
                      </span>
                      <span className="tabular font-mono text-[#8C9EAF]">
                        {reg.count} {tNav("events").toLowerCase()}
                      </span>
                    </div>
                    <div className="mt-1.5 h-[3px] rounded-full bg-[#101B28]">
                      <div
                        className="h-full rounded-full bg-[#00D4E8] shadow-[0_0_8px_#00D4E8aa]"
                        style={{ width: `${Math.max(4, (reg.count / maxRegion) * 100)}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </ChartContainer>
        </div>
      </div>
    </div>
  );
}
