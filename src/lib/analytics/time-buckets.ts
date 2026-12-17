export type Granularity = "day" | "week" | "month";

export interface AnalyticsEventInput {
  id: number;
  source: string;
  eventType: string;
  occurredAt: string;
  lat: number;
  lon: number;
  regionCode?: string | null;
}

export interface TimeBucketRow {
  bucket: string;
  total: number;
  earthquake: number;
  wildfire: number;
  volcano: number;
  storm: number;
}

export interface SourceCoverage {
  source: string;
  count: number;
  earliestAt: string;
  latestAt: string;
}

/**
 * Returns UTC bucket key:
 * - day: YYYY-MM-DD
 * - week: YYYY-MM-DD of UTC Monday
 * - month: YYYY-MM
 */
export function getUtcBucketKey(isoDate: string, granularity: Granularity): string {
  const d = new Date(isoDate);
  const year = d.getUTCFullYear();
  const month = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");

  if (granularity === "day") {
    return `${year}-${month}-${day}`;
  }
  if (granularity === "month") {
    return `${year}-${month}`;
  }

  // UTC Monday-anchored week start
  const dayOfWeek = d.getUTCDay(); // 0=Sun..6=Sat
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday = new Date(
    Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + diffToMonday)
  );
  const my = monday.getUTCFullYear();
  const mm = String(monday.getUTCMonth() + 1).padStart(2, "0");
  const md = String(monday.getUTCDate()).padStart(2, "0");
  return `${my}-${mm}-${md}`;
}

export function bucketEventsByGranularity(
  events: AnalyticsEventInput[],
  granularity: Granularity
): TimeBucketRow[] {
  const map = new Map<string, TimeBucketRow>();

  for (const ev of events) {
    const key = getUtcBucketKey(ev.occurredAt, granularity);
    const row = map.get(key) ?? {
      bucket: key,
      total: 0,
      earthquake: 0,
      wildfire: 0,
      volcano: 0,
      storm: 0,
    };
    row.total++;
    if (ev.eventType === "earthquake") row.earthquake++;
    else if (ev.eventType === "wildfire") row.wildfire++;
    else if (ev.eventType === "volcano") row.volcano++;
    else if (ev.eventType === "storm") row.storm++;
    map.set(key, row);
  }

  return Array.from(map.values()).sort((a, b) =>
    a.bucket.localeCompare(b.bucket)
  );
}

export function computeCoverageRange(
  events: AnalyticsEventInput[]
): SourceCoverage[] {
  const map = new Map<
    string,
    { count: number; minMs: number; maxMs: number }
  >();

  for (const ev of events) {
    const ms = new Date(ev.occurredAt).getTime();
    if (Number.isNaN(ms)) continue;
    const prev = map.get(ev.source);
    if (!prev) {
      map.set(ev.source, { count: 1, minMs: ms, maxMs: ms });
    } else {
      prev.count++;
      if (ms < prev.minMs) prev.minMs = ms;
      if (ms > prev.maxMs) prev.maxMs = ms;
    }
  }

  return Array.from(map.entries()).map(([source, v]) => ({
    source,
    count: v.count,
    earliestAt: new Date(v.minMs).toISOString(),
    latestAt: new Date(v.maxMs).toISOString(),
  }));
}

export function inferContinentRough(lat: number, lon: number): string {
  if (lat < -60) return "Antarctica";
  if (lon >= -170 && lon <= -30) {
    return lat >= 12 ? "North America" : "South America";
  }
  if (lon > -30 && lon <= 60) {
    if (lat >= 35) return "Europe";
    return lat >= -35 ? "Africa" : "Oceania";
  }
  if (lon > 60 && lon <= 180) {
    return lat < -10 ? "Oceania" : "Asia";
  }
  return "Global / Ocean";
}

export function groupEventsByContinent(
  events: AnalyticsEventInput[]
): Array<{ continent: string; count: number }> {
  const counts = new Map<string, number>();
  for (const ev of events) {
    const c = inferContinentRough(ev.lat, ev.lon);
    counts.set(c, (counts.get(c) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([continent, count]) => ({ continent, count }))
    .sort((a, b) => b.count - a.count);
}
