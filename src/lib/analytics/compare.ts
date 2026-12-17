import {
  getUtcBucketKey,
  inferContinentRough,
  type AnalyticsEventInput,
} from "./time-buckets";

export const MAX_COMPARE_REGIONS = 4;

export const COMPARE_REGIONS = [
  { name: "Europe", areaKm2: 10_180_000, color: "#00D4E8" },
  { name: "North America", areaKm2: 24_709_000, color: "#FF5252" },
  { name: "South America", areaKm2: 17_840_000, color: "#FF8A24" },
  { name: "Asia", areaKm2: 44_579_000, color: "#C084FC" },
  { name: "Africa", areaKm2: 30_370_000, color: "#22C98B" },
  { name: "Oceania", areaKm2: 8_525_989, color: "#299BFF" },
] as const;

export type CompareRegionName = (typeof COMPARE_REGIONS)[number]["name"];

export function addRegionWithLimit(
  current: string[],
  next: string,
  max = MAX_COMPARE_REGIONS
): string[] {
  if (current.includes(next)) return current;
  if (current.length >= max) return current;
  return [...current, next];
}

export interface RegionComparisonRow {
  region: string;
  color: string;
  total: number;
  earthquake: number;
  wildfire: number;
  storm: number;
  volcano: number;
  pctOfGlobal: number;
  perMillionKm2: number;
}

export function computeRegionComparison(
  events: AnalyticsEventInput[],
  selectedRegions: string[]
): {
  rows: RegionComparisonRow[];
  days: string[];
  seriesByRegion: Record<string, number[]>;
} {
  const globalTotal = events.length;
  const daySet = new Set<string>();
  const dayRegionCounts = new Map<string, Map<string, number>>();

  const acc = new Map<
    string,
    { total: number; eq: number; wf: number; st: number; vol: number }
  >();
  for (const r of selectedRegions) {
    acc.set(r, { total: 0, eq: 0, wf: 0, st: 0, vol: 0 });
  }

  for (const ev of events) {
    const region = inferContinentRough(ev.lat, ev.lon);
    const day = getUtcBucketKey(ev.occurredAt, "day");
    daySet.add(day);

    const target = acc.get(region);
    if (!target) continue;

    target.total++;
    if (ev.eventType === "earthquake") target.eq++;
    else if (ev.eventType === "wildfire") target.wf++;
    else if (ev.eventType === "storm") target.st++;
    else if (ev.eventType === "volcano") target.vol++;

    const byReg = dayRegionCounts.get(day) ?? new Map<string, number>();
    byReg.set(region, (byReg.get(region) ?? 0) + 1);
    dayRegionCounts.set(day, byReg);
  }

  const days = Array.from(daySet).sort().slice(-14);
  const seriesByRegion: Record<string, number[]> = {};
  for (const r of selectedRegions) {
    seriesByRegion[r] = days.map((d) => dayRegionCounts.get(d)?.get(r) ?? 0);
  }

  const rows: RegionComparisonRow[] = selectedRegions.map((region) => {
    const meta = COMPARE_REGIONS.find((c) => c.name === region);
    const c = acc.get(region) ?? { total: 0, eq: 0, wf: 0, st: 0, vol: 0 };
    const areaM = (meta?.areaKm2 ?? 10_000_000) / 1_000_000;
    return {
      region,
      color: meta?.color ?? "#00D4E8",
      total: c.total,
      earthquake: c.eq,
      wildfire: c.wf,
      storm: c.st,
      volcano: c.vol,
      pctOfGlobal:
        globalTotal > 0
          ? Number(((c.total / globalTotal) * 100).toFixed(1))
          : 0,
      perMillionKm2: Number((c.total / areaM).toFixed(1)),
    };
  });

  return { rows, days, seriesByRegion };
}
