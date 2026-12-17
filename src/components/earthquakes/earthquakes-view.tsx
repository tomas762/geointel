"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Activity, Layers, ArrowDownUp, AlertTriangle, ExternalLink } from "lucide-react";
import type * as echarts from "echarts";
import { Link } from "@/i18n/navigation";
import { KpiCard } from "@/components/data/kpi-card";
import { ChartContainer } from "@/components/data/chart-container";
import { DataTable, type ColumnDef } from "@/components/data/data-table";
import { EChartsBox } from "@/components/charts/echarts-box";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/feedback/states";
import {
  computeEarthquakeAnalytics,
  type EarthquakeRow,
} from "@/lib/analytics/earthquakes";

function projectLonLat(lon: number, lat: number) {
  return {
    x: ((lon + 180) / 360) * 720,
    y: ((90 - lat) / 180) * 300,
  };
}

export function EarthquakesView({
  initialItems,
}: {
  initialItems: EarthquakeRow[];
}) {
  const tNav = useTranslations("nav");
  const [minMag, setMinMag] = useState(0);
  const [depthBand, setDepthBand] = useState<"all" | "shallow" | "intermediate" | "deep">("all");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<EarthquakeRow | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return initialItems.filter((r) => {
      if (minMag > 0 && (r.mag ?? 0) < minMag) return false;
      if (depthBand === "shallow" && (r.depthKm ?? 999) >= 70) return false;
      if (
        depthBand === "intermediate" &&
        ((r.depthKm ?? -1) < 70 || (r.depthKm ?? 999) >= 300)
      )
        return false;
      if (depthBand === "deep" && (r.depthKm ?? -1) < 300) return false;
      if (q && !r.title.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [initialItems, minMag, depthBand, query]);

  const analytics = useMemo(
    () => computeEarthquakeAnalytics(filtered),
    [filtered]
  );

  const magSeriesOption = useMemo<echarts.EChartsCoreOption>(
    () => ({
      backgroundColor: "transparent",
      tooltip: { trigger: "axis" },
      grid: { left: 36, right: 12, top: 14, bottom: 24 },
      xAxis: {
        type: "category",
        data: analytics.magSeries.map((p) => p.time),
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
          type: "line",
          smooth: true,
          data: analytics.magSeries.map((p) => p.mag),
          lineStyle: { color: "#FF5252", width: 2 },
          itemStyle: { color: "#FF5252" },
        },
      ],
    }),
    [analytics.magSeries]
  );

  const depthBinsOption = useMemo<echarts.EChartsCoreOption>(
    () => ({
      backgroundColor: "transparent",
      tooltip: { trigger: "axis" },
      grid: { left: 36, right: 12, top: 14, bottom: 24 },
      xAxis: {
        type: "category",
        data: analytics.depthBins.map((b) => b.label),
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
          type: "bar",
          data: analytics.depthBins.map((b) => b.count),
          itemStyle: { color: "#00D4E8", borderRadius: [4, 4, 0, 0] },
        },
      ],
    }),
    [analytics.depthBins]
  );

  const columns: ColumnDef<EarthquakeRow>[] = [
    {
      key: "time",
      header: "UTC",
      cell: (r) => (
        <span className="font-mono text-xs text-[#8C9EAF]">
          {new Date(r.occurredAt).toISOString().slice(5, 16).replace("T", " ")}
        </span>
      ),
    },
    {
      key: "mag",
      header: "Magnitude",
      cell: (r) => (
        <Badge tone="earthquake">
          {typeof r.mag === "number" ? `M ${r.mag.toFixed(1)}` : "—"}
        </Badge>
      ),
    },
    {
      key: "depth",
      header: "Depth",
      cell: (r) => (
        <span className="font-mono text-xs">
          {typeof r.depthKm === "number" ? `${r.depthKm.toFixed(1)} km` : "—"}
        </span>
      ),
    },
    {
      key: "title",
      header: "Location",
      cell: (r) => <span className="line-clamp-1 text-xs">{r.title}</span>,
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-[#E7EEF5]">
            {tNav("earthquakes")}
          </h1>
          <p className="text-xs text-[#8C9EAF]">
            USGS real-time feed & FDSN catalog (MMI / tsunami shown only when reported by USGS)
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/map?types=earthquake"
            className="inline-flex h-8 items-center rounded-[6px] border border-[#233443] bg-[#121F2C] px-3 text-xs text-[#E7EEF5] hover:border-[#00D4E8]/60"
          >
            2D Map
          </Link>
          <Link
            href="/globe"
            className="inline-flex h-8 items-center rounded-[6px] border border-[#233443] bg-[#121F2C] px-3 text-xs text-[#E7EEF5] hover:border-[#00D4E8]/60"
          >
            3D Globe
          </Link>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Earthquakes"
          value={analytics.totalCount}
          icon={<Activity className="h-4 w-4" />}
          accentColor="#FF5252"
        />
        <KpiCard
          label="Max Magnitude"
          value={analytics.maxMag !== null ? `M ${analytics.maxMag.toFixed(1)}` : "—"}
          icon={<Layers className="h-4 w-4" />}
          accentColor="#FF5252"
        />
        <KpiCard
          label="Avg Depth"
          value={analytics.avgDepthKm !== null ? `${analytics.avgDepthKm} km` : "—"}
          icon={<ArrowDownUp className="h-4 w-4" />}
          accentColor="#00D4E8"
        />
        <KpiCard
          label="USGS Tsunami Flagged"
          value={analytics.tsunamiFlaggedCount}
          icon={<AlertTriangle className="h-4 w-4" />}
          accentColor="#FF8A24"
        />
      </div>

      {/* Filters + Map */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <aside className="rounded-[10px] border border-[#233443] bg-[#0C1520] p-4 space-y-3 xl:col-span-3">
          <div className="text-xs font-semibold text-[#E7EEF5]">Filters</div>
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by place..."
            aria-label="Filter earthquakes by place"
          />
          <div className="space-y-1">
            <label className="text-xs text-[#8C9EAF]" htmlFor="eq-min-mag">
              Min Magnitude
            </label>
            <select
              id="eq-min-mag"
              value={String(minMag)}
              onChange={(e) => setMinMag(Number(e.target.value))}
              className="h-9 w-full rounded-[8px] border border-[#233443] bg-[#060B12] px-3 text-xs text-[#E7EEF5]"
            >
              <option value="0">All magnitudes</option>
              <option value="2.5">M ≥ 2.5</option>
              <option value="4.5">M ≥ 4.5</option>
              <option value="6">M ≥ 6.0</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-xs text-[#8C9EAF]" htmlFor="eq-depth">
              Depth Band
            </label>
            <select
              id="eq-depth"
              value={depthBand}
              onChange={(e) =>
                setDepthBand(
                  e.target.value as "all" | "shallow" | "intermediate" | "deep"
                )
              }
              className="h-9 w-full rounded-[8px] border border-[#233443] bg-[#060B12] px-3 text-xs text-[#E7EEF5]"
            >
              <option value="all">All depths</option>
              <option value="shallow">Shallow (&lt; 70 km)</option>
              <option value="intermediate">Intermediate (70–300 km)</option>
              <option value="deep">Deep (≥ 300 km)</option>
            </select>
          </div>
        </aside>

        <div className="xl:col-span-6">
          <ChartContainer title="Seismic Distribution">
            <svg
              viewBox="0 0 720 300"
              className="h-60 w-full rounded-[8px] border border-[#233443] bg-[#060B12]"
            >
              {filtered.map((eq) => {
                const { x, y } = projectLonLat(eq.lon, eq.lat);
                const isSel = selected?.id === eq.id;
                return (
                  <circle
                    key={eq.id}
                    cx={x}
                    cy={y}
                    r={eq.mag && eq.mag >= 5 ? 5.5 : 3.2}
                    fill="#FF5252"
                    fillOpacity={0.8}
                    stroke={isSel ? "#00D4E8" : "none"}
                    strokeWidth={2}
                    onClick={() => setSelected(eq)}
                    className="cursor-pointer"
                  />
                );
              })}
            </svg>
          </ChartContainer>
        </div>

        <aside className="rounded-[10px] border border-[#233443] bg-[#0C1520] p-4 space-y-3 xl:col-span-3">
          <div className="text-xs font-semibold text-[#E7EEF5]">
            Earthquake Detail
          </div>
          {selected ? (
            <div className="space-y-3 text-xs">
              <div className="font-semibold text-[#E7EEF5]">{selected.title}</div>
              <dl className="space-y-1.5 font-mono">
                <div className="flex justify-between">
                  <dt className="text-[#8C9EAF]">ID</dt>
                  <dd>{selected.externalId}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#8C9EAF]">Mag</dt>
                  <dd className="text-[#FF5252]">
                    {selected.mag !== null ? `M ${selected.mag.toFixed(1)}` : "—"}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#8C9EAF]">Depth</dt>
                  <dd>
                    {selected.depthKm !== null
                      ? `${selected.depthKm.toFixed(1)} km`
                      : "—"}
                  </dd>
                </div>
                {selected.mmi !== null ? (
                  <div className="flex justify-between">
                    <dt className="text-[#8C9EAF]">MMI</dt>
                    <dd>{selected.mmi.toFixed(1)}</dd>
                  </div>
                ) : null}
                {selected.tsunami !== null ? (
                  <div className="flex justify-between">
                    <dt className="text-[#8C9EAF]">Tsunami</dt>
                    <dd>{selected.tsunami ? "Flagged (1)" : "No (0)"}</dd>
                  </div>
                ) : null}
              </dl>
              {selected.sourceUrl ? (
                <a
                  href={selected.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-[6px] bg-[#00D4E8] text-xs font-medium text-[#060B12]"
                >
                  USGS Event
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ) : null}
            </div>
          ) : (
            <p className="text-xs text-[#8C9EAF]">
              Select a seismic event on the map or table to inspect USGS fields.
            </p>
          )}
        </aside>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ChartContainer title="Magnitude Over Time">
          <EChartsBox option={magSeriesOption} className="h-48 w-full" />
        </ChartContainer>
        <ChartContainer title="Depth Distribution">
          <EChartsBox option={depthBinsOption} className="h-48 w-full" />
        </ChartContainer>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <EmptyState
          onClear={() => {
            setMinMag(0);
            setDepthBand("all");
            setQuery("");
          }}
        />
      ) : (
        <DataTable
          columns={columns}
          data={filtered.slice(0, 50)}
          getRowKey={(r) => String(r.id)}
          onRowClick={(r) => setSelected(r)}
        />
      )}
    </div>
  );
}
