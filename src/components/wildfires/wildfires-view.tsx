"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import {
  Flame,
  AlertTriangle,
  Zap,
  ShieldCheck,
  ExternalLink,
  Info,
} from "lucide-react";
import type * as echarts from "echarts";
import { KpiCard } from "@/components/data/kpi-card";
import { ChartContainer } from "@/components/data/chart-container";
import { DataTable, type ColumnDef } from "@/components/data/data-table";
import { EChartsBox } from "@/components/charts/echarts-box";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/feedback/states";
import {
  computeWildfireAnalytics,
  type FireDetectionRow,
  type WildfireEventRow,
} from "@/lib/analytics/wildfires";

function projectLonLat(lon: number, lat: number) {
  return {
    x: ((lon + 180) / 360) * 720,
    y: ((90 - lat) / 180) * 300,
  };
}

export function WildfiresView({
  initialEvents,
  initialDetections,
  firmsConfigured,
}: {
  initialEvents: WildfireEventRow[];
  initialDetections: FireDetectionRow[];
  firmsConfigured: boolean;
}) {
  const tNav = useTranslations("nav");
  const [query, setQuery] = useState("");
  const [viewMode, setViewMode] = useState<"global" | "regional">("global");
  const [selected, setSelected] = useState<WildfireEventRow | null>(
    initialEvents[0] ?? null
  );

  const filteredEvents = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return initialEvents;
    return initialEvents.filter((e) => e.title.toLowerCase().includes(q));
  }, [initialEvents, query]);

  const analytics = useMemo(
    () => computeWildfireAnalytics(filteredEvents, initialDetections),
    [filteredEvents, initialDetections]
  );

  const trendOption = useMemo<echarts.EChartsCoreOption>(
    () => ({
      backgroundColor: "transparent",
      tooltip: { trigger: "axis" },
      grid: { left: 36, right: 12, top: 14, bottom: 24 },
      xAxis: {
        type: "category",
        data: analytics.trendByDay.map((d) => d.day.slice(5)),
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
          name: "EONET Events",
          type: "bar",
          data: analytics.trendByDay.map((d) => d.events),
          itemStyle: { color: "#FF8A24", borderRadius: [4, 4, 0, 0] },
        },
        {
          name: "FIRMS Detections",
          type: "line",
          data: analytics.trendByDay.map((d) => d.detections),
          lineStyle: { color: "#FF5252", width: 2 },
        },
      ],
    }),
    [analytics.trendByDay]
  );

  const columns: ColumnDef<WildfireEventRow>[] = [
    {
      key: "date",
      header: "UTC",
      cell: (r) => (
        <span className="font-mono text-xs text-[#8C9EAF]">
          {new Date(r.occurredAt).toISOString().slice(0, 10)}
        </span>
      ),
    },
    {
      key: "title",
      header: "Wildfire Event (NASA EONET)",
      cell: (r) => <span className="text-xs text-[#E7EEF5]">{r.title}</span>,
    },
    {
      key: "coords",
      header: "Coordinates",
      cell: (r) => (
        <span className="font-mono text-xs text-[#8C9EAF]">
          {r.lat.toFixed(2)}, {r.lon.toFixed(2)}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-[#E7EEF5]">
            {tNav("wildfires")}
          </h1>
          <p className="text-xs text-[#8C9EAF]">
            NASA EONET curated wildfire events + NASA FIRMS thermal detections (MW FRP)
          </p>
        </div>

        <div className="inline-flex rounded-[8px] border border-[#233443] bg-[#0C1520] p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setViewMode("global")}
            className={`rounded-[6px] px-3 py-1 cursor-pointer ${
              viewMode === "global"
                ? "bg-[#121F2C] text-[#00D4E8]"
                : "text-[#8C9EAF]"
            }`}
          >
            Global
          </button>
          <button
            type="button"
            onClick={() => setViewMode("regional")}
            className={`rounded-[6px] px-3 py-1 cursor-pointer ${
              viewMode === "regional"
                ? "bg-[#121F2C] text-[#00D4E8]"
                : "text-[#8C9EAF]"
            }`}
          >
            Regional
          </button>
        </div>
      </div>

      {/* Scientific Integrity & FIRMS Status Banners */}
      <div className="space-y-2">
        <div className="flex items-center gap-2.5 rounded-[8px] border border-[#233443] bg-[#0C1520] px-4 py-2.5 text-xs text-[#8C9EAF]">
          <Info className="h-4 w-4 shrink-0 text-[#00D4E8]" />
          <span>
            Thermal detections (FIRMS) ≠ unique wildfires. Burned area (ha) and severity labels are omitted because neither EONET nor FIRMS NRT provides verified perimeter area.
          </span>
        </div>

        {!firmsConfigured ? (
          <div
            role="status"
            className="flex items-center gap-2.5 rounded-[8px] border border-[#FF8A24]/40 bg-[#FF8A24]/10 px-4 py-2.5 text-xs text-[#E7EEF5]"
          >
            <AlertTriangle className="h-4 w-4 shrink-0 text-[#FF8A24]" />
            <span>
              <strong>FIRMS not configured</strong> — displaying NASA EONET wildfire events only. Add{" "}
              <code className="font-mono text-[#FF8A24]">FIRMS_MAP_KEY</code> to enable VIIRS/MODIS hotspot detections.
            </span>
          </div>
        ) : null}
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="EONET Wildfire Events"
          value={analytics.eonetEventCount}
          icon={<Flame className="h-4 w-4" />}
          accentColor="#FF8A24"
        />
        <KpiCard
          label="FIRMS Detections"
          value={firmsConfigured ? analytics.detectionCount : "—"}
          icon={<AlertTriangle className="h-4 w-4" />}
          accentColor="#FF5252"
        />
        <KpiCard
          label="Max FRP (MW)"
          value={analytics.maxFrpMw !== null ? `${analytics.maxFrpMw} MW` : "—"}
          icon={<Zap className="h-4 w-4" />}
          accentColor="#FF8A24"
        />
        <KpiCard
          label="High Confidence (FIRMS)"
          value={firmsConfigured ? analytics.highConfidenceCount : "—"}
          icon={<ShieldCheck className="h-4 w-4" />}
          accentColor="#22C98B"
        />
      </div>

      {/* Map + Detail */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <ChartContainer
            title={
              viewMode === "regional" && selected
                ? `Regional Focus — ${selected.title}`
                : "Global Wildfire Distribution"
            }
          >
            <svg
              viewBox={
                viewMode === "regional" && selected
                  ? `${Math.max(0, projectLonLat(selected.lon, selected.lat).x - 90)} ${Math.max(
                      0,
                      projectLonLat(selected.lon, selected.lat).y - 45
                    )} 180 90`
                  : "0 0 720 300"
              }
              className="h-64 w-full rounded-[8px] border border-[#233443] bg-[#060B12]"
            >
              {filteredEvents.map((ev) => {
                const { x, y } = projectLonLat(ev.lon, ev.lat);
                const isSel = selected?.id === ev.id;
                return (
                  <circle
                    key={ev.id}
                    cx={x}
                    cy={y}
                    r={viewMode === "regional" ? 2.5 : 4}
                    fill="#FF8A24"
                    fillOpacity={0.85}
                    stroke={isSel ? "#00D4E8" : "none"}
                    strokeWidth={viewMode === "regional" ? 1 : 2}
                    onClick={() => setSelected(ev)}
                    className="cursor-pointer"
                  >
                    <title>{ev.title}</title>
                  </circle>
                );
              })}
              {initialDetections.map((d) => {
                const { x, y } = projectLonLat(d.lon, d.lat);
                return (
                  <circle
                    key={`det-${d.id}`}
                    cx={x}
                    cy={y}
                    r={1.5}
                    fill="#FF5252"
                    fillOpacity={0.7}
                  />
                );
              })}
            </svg>
          </ChartContainer>
        </div>

        <aside className="rounded-[10px] border border-[#233443] bg-[#0C1520] p-4 space-y-3 xl:col-span-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#E7EEF5]">
              Event Detail
            </span>
            <Badge tone="wildfire">EONET</Badge>
          </div>
          {selected ? (
            <div className="space-y-3 text-xs">
              <div className="text-sm font-semibold text-[#E7EEF5]">
                {selected.title}
              </div>
              <dl className="space-y-1.5 font-mono">
                <div className="flex justify-between">
                  <dt className="text-[#8C9EAF]">ID</dt>
                  <dd>{selected.externalId}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#8C9EAF]">Observed</dt>
                  <dd>{new Date(selected.occurredAt).toISOString().slice(0, 10)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#8C9EAF]">Coordinates</dt>
                  <dd>
                    {selected.lat.toFixed(3)}, {selected.lon.toFixed(3)}
                  </dd>
                </div>
              </dl>
              {selected.sourceUrl ? (
                <a
                  href={selected.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-[6px] bg-[#00D4E8] text-xs font-medium text-[#060B12]"
                >
                  Open Source
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ) : null}
            </div>
          ) : (
            <p className="text-xs text-[#8C9EAF]">
              Select a wildfire event to inspect source coordinates.
            </p>
          )}
        </aside>
      </div>

      {/* Trend & Table */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <ChartContainer title="Activity Trend">
            <EChartsBox option={trendOption} className="h-56 w-full" />
          </ChartContainer>
        </div>

        <div className="space-y-3 lg:col-span-7">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter wildfire events..."
            aria-label="Filter wildfire events"
          />
          {filteredEvents.length === 0 ? (
            <EmptyState onClear={() => setQuery("")} />
          ) : (
            <DataTable
              columns={columns}
              data={filteredEvents.slice(0, 25)}
              getRowKey={(r) => String(r.id)}
              onRowClick={(r) => setSelected(r)}
            />
          )}
        </div>
      </div>
    </div>
  );
}
