"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { GitCompare, X } from "lucide-react";
import type * as echarts from "echarts";
import { usePathname, useRouter } from "@/i18n/navigation";
import { ChartContainer } from "@/components/data/chart-container";
import { EChartsBox } from "@/components/charts/echarts-box";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  COMPARE_REGIONS,
  MAX_COMPARE_REGIONS,
  addRegionWithLimit,
  computeRegionComparison,
} from "@/lib/analytics/compare";
import type { AnalyticsEventInput } from "@/lib/analytics/time-buckets";

function CompareInner({ events }: { events: AnalyticsEventInput[] }) {
  const tNav = useTranslations("nav");
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const selectedRegions = useMemo(() => {
    const raw = searchParams.get("regions");
    if (!raw) return ["Europe", "North America", "Asia"];
    const validNames = new Set<string>(COMPARE_REGIONS.map((r) => r.name));
    const parsed = raw
      .split(",")
      .map((s) => s.trim())
      .filter((s) => validNames.has(s));
    return parsed.length > 0
      ? parsed.slice(0, MAX_COMPARE_REGIONS)
      : ["Europe", "North America", "Asia"];
  }, [searchParams]);

  const [normalizeByArea, setNormalizeByArea] = useState(false);

  function setRegionsInUrl(next: string[]) {
    const params = new URLSearchParams(searchParams.toString());
    if (next.length > 0) params.set("regions", next.join(","));
    else params.delete("regions");
    router.replace(`${pathname}?${params.toString()}`);
  }

  function handleAdd(region: string) {
    setRegionsInUrl(addRegionWithLimit(selectedRegions, region));
  }

  function handleRemove(region: string) {
    if (selectedRegions.length <= 1) return;
    setRegionsInUrl(selectedRegions.filter((r) => r !== region));
  }

  const comparison = useMemo(
    () => computeRegionComparison(events, selectedRegions),
    [events, selectedRegions]
  );

  const chartOption = useMemo<echarts.EChartsCoreOption>(
    () => ({
      backgroundColor: "transparent",
      tooltip: {
        trigger: "axis",
        axisPointer: { type: "cross" },
      },
      grid: { left: 40, right: 16, top: 18, bottom: 26 },
      xAxis: {
        type: "category",
        data: comparison.days.map((d) => d.slice(5)),
        axisLine: { lineStyle: { color: "#233443" } },
        axisLabel: { color: "#8C9EAF", fontSize: 10 },
      },
      yAxis: {
        type: "value",
        splitLine: { lineStyle: { color: "#233443", type: "dashed" } },
        axisLabel: { color: "#8C9EAF", fontSize: 10 },
      },
      series: comparison.rows.map((r) => ({
        name: r.region,
        type: "line",
        smooth: true,
        data: comparison.seriesByRegion[r.region] ?? [],
        lineStyle: { color: r.color, width: 2 },
        itemStyle: { color: r.color },
      })),
    }),
    [comparison]
  );

  const atLimit = selectedRegions.length >= MAX_COMPARE_REGIONS;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-semibold text-[#E7EEF5]">
            <GitCompare className="h-5 w-5 text-[#00D4E8]" />
            {tNav("compare")}
          </h1>
          <p className="text-xs text-[#8C9EAF]">
            Compare up to {MAX_COMPARE_REGIONS} regions side by side (URL-synced)
          </p>
        </div>

        <label className="flex items-center gap-2 text-xs text-[#E7EEF5] cursor-pointer">
          <Switch
            checked={normalizeByArea}
            onCheckedChange={setNormalizeByArea}
            aria-label="Normalize by area"
          />
          <span>Normalize per 1M km²</span>
        </label>
      </div>

      {/* Region Chips + Picker */}
      <div className="flex flex-wrap items-center gap-2 rounded-[10px] border border-[#233443] bg-[#0C1520] p-3">
        {selectedRegions.map((reg) => {
          const meta = COMPARE_REGIONS.find((c) => c.name === reg);
          return (
            <span
              key={reg}
              className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#233443] bg-[#121F2C] px-2.5 py-1 text-xs text-[#E7EEF5]"
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: meta?.color ?? "#00D4E8" }}
              />
              {reg}
              {selectedRegions.length > 1 ? (
                <button
                  type="button"
                  onClick={() => handleRemove(reg)}
                  aria-label={`Remove ${reg}`}
                  className="text-[#8C9EAF] hover:text-[#E7EEF5] cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              ) : null}
            </span>
          );
        })}

        <div className="ml-auto flex flex-wrap items-center gap-1.5">
          {COMPARE_REGIONS.filter((r) => !selectedRegions.includes(r.name)).map(
            (r) => (
              <button
                key={r.name}
                type="button"
                disabled={atLimit}
                onClick={() => handleAdd(r.name)}
                className="rounded-[6px] border border-[#233443] bg-[#060B12] px-2.5 py-1 text-xs text-[#8C9EAF] hover:border-[#00D4E8] hover:text-[#E7EEF5] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                + {r.name}
              </button>
            )
          )}
          {atLimit ? <Badge tone="neutral">Max 4 regions</Badge> : null}
        </div>
      </div>

      {/* Comparison Table */}
      <div className="overflow-x-auto rounded-[10px] border border-[#233443] bg-[#0C1520]">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-[#233443] bg-[#121F2C]/60 text-[#8C9EAF] uppercase">
              <th className="px-4 py-2.5">Metric</th>
              {comparison.rows.map((r) => (
                <th key={r.region} className="px-4 py-2.5 font-mono" style={{ color: r.color }}>
                  {r.region}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#233443]/60 font-mono">
            <tr>
              <td className="px-4 py-2.5 font-sans text-[#8C9EAF]">Total Events</td>
              {comparison.rows.map((r) => (
                <td key={r.region} className="px-4 py-2.5 text-[#E7EEF5]">
                  {r.total}
                </td>
              ))}
            </tr>
            <tr>
              <td className="px-4 py-2.5 font-sans text-[#8C9EAF]">Earthquakes</td>
              {comparison.rows.map((r) => (
                <td key={r.region} className="px-4 py-2.5 text-[#FF5252]">
                  {r.earthquake}
                </td>
              ))}
            </tr>
            <tr>
              <td className="px-4 py-2.5 font-sans text-[#8C9EAF]">Wildfires</td>
              {comparison.rows.map((r) => (
                <td key={r.region} className="px-4 py-2.5 text-[#FF8A24]">
                  {r.wildfire}
                </td>
              ))}
            </tr>
            <tr>
              <td className="px-4 py-2.5 font-sans text-[#8C9EAF]">Storms / Volcanoes</td>
              {comparison.rows.map((r) => (
                <td key={r.region} className="px-4 py-2.5 text-[#299BFF]">
                  {r.storm + r.volcano}
                </td>
              ))}
            </tr>
            <tr>
              <td className="px-4 py-2.5 font-sans text-[#8C9EAF]">% of Global Events</td>
              {comparison.rows.map((r) => (
                <td key={r.region} className="px-4 py-2.5 text-[#E7EEF5]">
                  {r.pctOfGlobal}%
                </td>
              ))}
            </tr>
            {normalizeByArea ? (
              <tr>
                <td className="px-4 py-2.5 font-sans text-[#8C9EAF]">
                  Density (per 1M km²)
                </td>
                {comparison.rows.map((r) => (
                  <td key={r.region} className="px-4 py-2.5 text-[#00D4E8]">
                    {r.perMillionKm2}
                  </td>
                ))}
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      {/* Synchronized Trend Chart */}
      <ChartContainer
        title="Synchronized Daily Trend"
        coverageNote="Shared crosshair across selected regions; continent boundaries approximated by bounding boxes."
      >
        <EChartsBox option={chartOption} className="h-64 w-full" />
      </ChartContainer>
    </div>
  );
}

export function CompareView({ events }: { events: AnalyticsEventInput[] }) {
  return (
    <Suspense fallback={null}>
      <CompareInner events={events} />
    </Suspense>
  );
}
