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
import { EChartsBox } from "@/components/charts/echarts-box";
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
    return {
      backgroundColor: "transparent",
      tooltip: { trigger: "item" },
      series: [
        {
          type: "pie",
          radius: ["55%", "78%"],
          label: { show: false },
          data: [
            { value: c.earthquake, name: t("earthquakes"), itemStyle: { color: "#FF5252" } },
            { value: c.wildfire, name: t("wildfires"), itemStyle: { color: "#FF8A24" } },
            { value: c.storm, name: t("storms"), itemStyle: { color: "#299BFF" } },
            { value: c.volcano, name: t("volcanoes"), itemStyle: { color: "#A855F7" } },
            { value: c.other, name: "Other", itemStyle: { color: "#8C9EAF" } },
          ],
        },
      ],
    };
  }, [stats.countsByType, t]);

  const activityOption = useMemo<echarts.EChartsCoreOption>(() => {
    return {
      backgroundColor: "transparent",
      tooltip: { trigger: "axis" },
      grid: { left: 36, right: 12, top: 16, bottom: 26 },
      xAxis: {
        type: "category",
        data: stats.activity24h.map((b) => b.hourLabel),
        axisLine: { lineStyle: { color: "#233443" } },
        axisLabel: { color: "#8C9EAF", fontSize: 10 },
      },
      yAxis: {
        type: "value",
        splitLine: { lineStyle: { color: "#233443", type: "dashed" } },
        axisLabel: { color: "#8C9EAF", fontSize: 10 },
      },
      series: [
        {
          name: t("earthquakes"),
          type: "line",
          smooth: true,
          showSymbol: false,
          data: stats.activity24h.map((b) => b.earthquake),
          lineStyle: { color: "#FF5252", width: 2 },
        },
        {
          name: t("wildfires"),
          type: "line",
          smooth: true,
          showSymbol: false,
          data: stats.activity24h.map((b) => b.wildfire),
          lineStyle: { color: "#FF8A24", width: 2 },
        },
        {
          name: t("storms"),
          type: "line",
          smooth: true,
          showSymbol: false,
          data: stats.activity24h.map((b) => b.storm),
          lineStyle: { color: "#299BFF", width: 2 },
        },
      ],
    };
  }, [stats.activity24h, t]);

  const columns: ColumnDef<DashboardEventRow>[] = [
    {
      key: "time",
      header: t("colTime"),
      cell: (r) => (
        <span className="font-mono text-xs text-[#8C9EAF]">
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
      cell: (r) => <span className="line-clamp-1 text-xs">{r.title}</span>,
    },
    {
      key: "metric",
      header: t("colMetric"),
      cell: (r) => (
        <span className="font-mono text-xs text-[#E7EEF5]">
          {typeof r.mag === "number" ? `M ${r.mag.toFixed(1)}` : "—"}
        </span>
      ),
    },
  ];

  const deltaStr =
    stats.deltaPct !== null
      ? `${stats.deltaPct > 0 ? "+" : ""}${stats.deltaPct}%`
      : undefined;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-[#E7EEF5]">{t("title")}</h1>
          <p className="text-xs text-[#8C9EAF]">{t("subtitle")}</p>
        </div>
        <div className="inline-flex rounded-[8px] border border-[#233443] bg-[#0C1520] p-1">
          {(["24h", "7d", "30d", "90d"] as const).map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => setWindowKey(w)}
              className={`rounded-[6px] px-3 py-1 font-mono text-xs cursor-pointer ${
                windowKey === w
                  ? "bg-[#121F2C] text-[#00D4E8]"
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
          label={t("earthquakes")}
          value={stats.countsByType.earthquake}
          icon={<Activity className="h-4 w-4" />}
          accentColor="#FF5252"
        />
        <KpiCard
          label={t("wildfires")}
          value={stats.countsByType.wildfire}
          icon={<Flame className="h-4 w-4" />}
          accentColor="#FF8A24"
        />
        <KpiCard
          label={t("storms")}
          value={stats.countsByType.storm}
          icon={<CloudLightning className="h-4 w-4" />}
          accentColor="#299BFF"
        />
        <KpiCard
          label={t("volcanoes")}
          value={stats.countsByType.volcano}
          icon={<Mountain className="h-4 w-4" />}
          accentColor="#A855F7"
        />
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="space-y-4 xl:col-span-8">
          {/* Mini World Map */}
          <ChartContainer
            title={t("mapTitle")}
            actions={
              <>
                <Link
                  href="/map"
                  className="inline-flex h-7 items-center gap-1.5 rounded-[6px] border border-[#233443] bg-[#121F2C] px-2.5 text-xs text-[#E7EEF5] hover:border-[#00D4E8]/60"
                >
                  <Map className="h-3.5 w-3.5 text-[#00D4E8]" />
                  {t("openFullMap")}
                </Link>
                <Link
                  href="/globe"
                  className="inline-flex h-7 items-center gap-1.5 rounded-[6px] border border-[#233443] bg-[#121F2C] px-2.5 text-xs text-[#E7EEF5] hover:border-[#00D4E8]/60"
                >
                  <Globe className="h-3.5 w-3.5 text-[#00D4E8]" />
                  {t("openGlobe")}
                </Link>
              </>
            }
          >
            {isFetching ? (
              <Skeleton className="h-64 w-full" />
            ) : (
              <div className="relative overflow-hidden rounded-[8px] border border-[#233443] bg-[#060B12]">
                <svg viewBox="0 0 720 320" className="h-64 w-full">
                  {/* Latitude / Longitude graticule */}
                  {[60, 120, 180, 240, 300, 360, 420, 480, 540, 600, 660].map(
                    (x) => (
                      <line
                        key={x}
                        x1={x}
                        y1={0}
                        x2={x}
                        y2={320}
                        stroke="#121F2C"
                        strokeWidth="1"
                      />
                    )
                  )}
                  {[80, 160, 240].map((y) => (
                    <line
                      key={y}
                      x1={0}
                      y1={y}
                      x2={720}
                      y2={y}
                      stroke="#121F2C"
                      strokeWidth="1"
                    />
                  ))}
                  {stats.mapPoints.map((pt) => {
                    const { x, y } = projectLonLat(pt.lon, pt.lat);
                    const color = EVENT_COLORS[pt.eventType] ?? "#8C9EAF";
                    return (
                      <circle
                        key={pt.id}
                        cx={x}
                        cy={y}
                        r={pt.mag && pt.mag >= 5 ? 4.5 : 3}
                        fill={color}
                        fillOpacity={0.85}
                      >
                        <title>{pt.title}</title>
                      </circle>
                    );
                  })}
                </svg>
              </div>
            )}
          </ChartContainer>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-[#E7EEF5]">
                  {t("recentEvents")}
                </h2>
                <Link
                  href="/events"
                  className="text-xs text-[#00D4E8] hover:underline"
                >
                  {t("viewAll")} →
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
                <EChartsBox option={donutOption} className="h-52 w-full" />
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
              <ul className="space-y-2">
                {sourcesHealth.map((s) => (
                  <li
                    key={s.source}
                    className="flex items-center justify-between rounded-[8px] border border-[#233443] bg-[#121F2C]/50 px-3 py-2 text-xs"
                  >
                    <span className="font-mono uppercase text-[#E7EEF5]">
                      {s.source}
                    </span>
                    <div className="flex items-center gap-2">
                      {s.lastLatencyMs !== null ? (
                        <span className="font-mono text-[11px] text-[#8C9EAF]">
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
              <ul className="space-y-2">
                {stats.topRegions.map((reg, i) => (
                  <li
                    key={reg.regionCode}
                    className="flex items-center justify-between text-xs"
                  >
                    <span className="font-mono text-[#E7EEF5]">
                      {i + 1}. {reg.regionCode}
                    </span>
                    <span className="font-mono text-[#8C9EAF]">
                      {reg.count} {tNav("events").toLowerCase()}
                    </span>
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
