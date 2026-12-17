"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import {
  Mountain,
  CloudLightning,
  ExternalLink,
  Info,
  Clock,
  Layers,
} from "lucide-react";
import { KpiCard } from "@/components/data/kpi-card";
import { ChartContainer } from "@/components/data/chart-container";
import { DataTable, type ColumnDef } from "@/components/data/data-table";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/feedback/states";
import {
  isNoaaCoveredBasin,
  type HazardEventWithTrack,
} from "@/lib/analytics/storms";

function projectLonLat(lon: number, lat: number) {
  return {
    x: ((lon + 180) / 360) * 720,
    y: ((90 - lat) / 180) * 300,
  };
}

export function HazardModuleView({
  mode,
  initialItems,
}: {
  mode: "volcano" | "storm";
  initialItems: HazardEventWithTrack[];
}) {
  const tNav = useTranslations("nav");
  const [viewMode, setViewMode] = useState<"global" | "regional">("global");
  const [selected, setSelected] = useState<HazardEventWithTrack | null>(
    initialItems[0] ?? null
  );

  const isStorm = mode === "storm";
  const accent = isStorm ? "#299BFF" : "#A855F7";
  const Icon = isStorm ? CloudLightning : Mountain;

  const totalObservations = useMemo(
    () => initialItems.reduce((acc, item) => acc + item.observations.length, 0),
    [initialItems]
  );

  const columns: ColumnDef<HazardEventWithTrack>[] = [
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
      header: isStorm ? "Storm / Cyclone" : "Volcano",
      cell: (r) => <span className="text-xs text-[#E7EEF5]">{r.title}</span>,
    },
    {
      key: "obs",
      header: "Observations",
      cell: (r) => (
        <span className="font-mono text-xs text-[#8C9EAF]">
          {r.observations.length}
        </span>
      ),
    },
    {
      key: "source",
      header: "Source",
      cell: (r) => (
        <Badge tone={isStorm ? "storm" : "volcano"}>
          {r.source.toUpperCase()}
        </Badge>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-[#E7EEF5]">
            {tNav(isStorm ? "storms" : "volcanoes")}
          </h1>
          <p className="text-xs text-[#8C9EAF]">
            {isStorm
              ? "NASA EONET severeStorms & NOAA NHC observed tracks"
              : "NASA EONET curated volcanic activity & observation timeline"}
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

      {isStorm ? (
        <div className="flex items-center gap-2.5 rounded-[8px] border border-[#233443] bg-[#0C1520] px-4 py-2.5 text-xs text-[#8C9EAF]">
          <Info className="h-4 w-4 shrink-0 text-[#299BFF]" />
          <span>
            NOAA NHC covers Atlantic &amp; Eastern/Central Pacific basins only; other ocean basins are sourced from NASA EONET. Observed tracks are built from chronological <code className="font-mono">event_observations</code>.
          </span>
        </div>
      ) : (
        <div className="flex items-center gap-2.5 rounded-[8px] border border-[#233443] bg-[#0C1520] px-4 py-2.5 text-xs text-[#8C9EAF]">
          <Info className="h-4 w-4 shrink-0 text-[#A855F7]" />
          <span>
            Only source-reported observations and links are shown; unverified alert levels are omitted.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <KpiCard
          label={isStorm ? "Active Storms" : "Active Volcanoes"}
          value={initialItems.length}
          icon={<Icon className="h-4 w-4" />}
          accentColor={accent}
        />
        <KpiCard
          label="Recorded Observations"
          value={totalObservations}
          icon={<Clock className="h-4 w-4" />}
          accentColor="#00D4E8"
        />
        <KpiCard
          label="Sources"
          value={isStorm ? "EONET + NOAA NHC" : "NASA EONET"}
          icon={<Layers className="h-4 w-4" />}
          accentColor={accent}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <ChartContainer
            title={
              viewMode === "regional" && selected
                ? `Regional View — ${selected.title}`
                : isStorm
                  ? "Global Storm Tracks & Positions"
                  : "Global Volcanic Activity"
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
              {/* Draw storm tracks */}
              {isStorm
                ? initialItems.map((item) => {
                    if (item.observations.length < 2) return null;
                    const pts = item.observations
                      .map((o) => {
                        const p = projectLonLat(o.lon, o.lat);
                        return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
                      })
                      .join(" ");
                    return (
                      <polyline
                        key={`track-${item.id}`}
                        points={pts}
                        fill="none"
                        stroke="#299BFF"
                        strokeOpacity={0.75}
                        strokeWidth={viewMode === "regional" ? 1 : 1.8}
                      />
                    );
                  })
                : null}

              {initialItems.map((ev) => {
                const { x, y } = projectLonLat(ev.lon, ev.lat);
                const isSel = selected?.id === ev.id;
                return (
                  <circle
                    key={ev.id}
                    cx={x}
                    cy={y}
                    r={viewMode === "regional" ? 2.5 : 4.5}
                    fill={accent}
                    stroke={isSel ? "#00D4E8" : "none"}
                    strokeWidth={viewMode === "regional" ? 1 : 2}
                    onClick={() => setSelected(ev)}
                    className="cursor-pointer"
                  >
                    <title>{ev.title}</title>
                  </circle>
                );
              })}
            </svg>
          </ChartContainer>
        </div>

        <aside className="rounded-[10px] border border-[#233443] bg-[#0C1520] p-4 space-y-3 xl:col-span-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#E7EEF5]">
              Observation Timeline
            </span>
            {selected ? (
              <Badge tone={isStorm ? "storm" : "volcano"}>
                {selected.source.toUpperCase()}
              </Badge>
            ) : null}
          </div>

          {selected ? (
            <div className="space-y-3 text-xs">
              <div className="text-sm font-semibold text-[#E7EEF5]">
                {selected.title}
              </div>
              {isStorm ? (
                <div className="font-mono text-[11px] text-[#8C9EAF]">
                  NHC Basin Coverage:{" "}
                  {isNoaaCoveredBasin(selected.lat, selected.lon)
                    ? "Covered (Atlantic / E. Pacific)"
                    : "Outside NHC basin (EONET)"}
                  {selected.classification ? ` · ${selected.classification}` : ""}
                </div>
              ) : null}
              <ul
                tabIndex={0}
                aria-label="Observation timeline list"
                className="max-h-44 overflow-y-auto space-y-1.5 pr-1"
              >
                {selected.observations.map((obs, idx) => (
                  <li
                    key={`${obs.observedAt}-${idx}`}
                    className="flex items-center justify-between rounded-[6px] border border-[#233443] bg-[#121F2C]/50 px-2.5 py-1.5 font-mono text-[11px]"
                  >
                    <span className="text-[#E7EEF5]">
                      {obs.observedAt.slice(0, 16).replace("T", " ")}
                    </span>
                    <span className="text-[#8C9EAF]">
                      {typeof obs.magnitudeValue === "number"
                        ? `${obs.magnitudeValue} ${obs.magnitudeUnit ?? ""}`
                        : `${obs.lat.toFixed(1)}, ${obs.lon.toFixed(1)}`}
                    </span>
                  </li>
                ))}
              </ul>
              {selected.sourceUrl ? (
                <a
                  href={selected.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-[6px] bg-[#00D4E8] text-xs font-medium text-[#060B12]"
                >
                  Open Upstream Source
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ) : null}
            </div>
          ) : (
            <p className="text-xs text-[#8C9EAF]">
              Select an event to inspect its observation history.
            </p>
          )}
        </aside>
      </div>

      {initialItems.length === 0 ? (
        <EmptyState />
      ) : (
        <DataTable
          columns={columns}
          data={initialItems}
          getRowKey={(r) => String(r.id)}
          onRowClick={(r) => setSelected(r)}
        />
      )}
    </div>
  );
}
