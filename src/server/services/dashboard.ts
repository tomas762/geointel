import { and, desc, eq, gte, lt, sql } from "drizzle-orm";
import { db } from "@/db";
import { earthquakeDetails, events } from "@/db/schema";
import { getAllSourceHealth } from "@/server/repositories/sources";
import { getLiveFallbackSnapshot } from "./live-fallback";

export interface DashboardEventRow {
  id: number;
  source: string;
  externalId: string;
  eventType: string;
  title: string;
  occurredAt: string;
  lat: number;
  lon: number;
  regionCode: string | null;
  mag: number | null;
}

export interface ActivityBucket {
  hourLabel: string;
  earthquake: number;
  wildfire: number;
  volcano: number;
  storm: number;
}

export interface DashboardStats {
  totalEvents: number;
  deltaPct: number | null;
  countsByType: {
    earthquake: number;
    wildfire: number;
    volcano: number;
    storm: number;
    other: number;
  };
  activity24h: ActivityBucket[];
  recentEvents: DashboardEventRow[];
  mapPoints: Array<{
    id: number;
    eventType: string;
    title: string;
    lat: number;
    lon: number;
    mag: number | null;
  }>;
  topRegions: Array<{ regionCode: string; count: number }>;
}

export function computeDeltaPct(
  currentCount: number,
  previousCount: number
): number | null {
  if (previousCount <= 0) return null;
  return Math.round(((currentCount - previousCount) / previousCount) * 100);
}

export function computeDashboardStats(
  rows: DashboardEventRow[],
  previousPeriodCount: number,
  now: Date = new Date()
): DashboardStats {
  const countsByType = {
    earthquake: 0,
    wildfire: 0,
    volcano: 0,
    storm: 0,
    other: 0,
  };

  const regionCounts = new Map<string, number>();

  for (const r of rows) {
    if (r.eventType === "earthquake") countsByType.earthquake++;
    else if (r.eventType === "wildfire") countsByType.wildfire++;
    else if (r.eventType === "volcano") countsByType.volcano++;
    else if (r.eventType === "storm") countsByType.storm++;
    else countsByType.other++;

    if (r.regionCode) {
      regionCounts.set(r.regionCode, (regionCounts.get(r.regionCode) ?? 0) + 1);
    }
  }

  // Build 24 hourly UTC buckets ending at current hour
  const endHourMs =
    Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate(),
      now.getUTCHours()
    ) + 3600_000;
  const start24hMs = endHourMs - 24 * 3600_000;

  const buckets: ActivityBucket[] = Array.from({ length: 24 }, (_, idx) => {
    const t = new Date(start24hMs + idx * 3600_000);
    const hh = String(t.getUTCHours()).padStart(2, "0");
    return {
      hourLabel: `${hh}:00`,
      earthquake: 0,
      wildfire: 0,
      volcano: 0,
      storm: 0,
    };
  });

  for (const r of rows) {
    const ts = new Date(r.occurredAt).getTime();
    if (ts >= start24hMs && ts < endHourMs) {
      const idx = Math.floor((ts - start24hMs) / 3600_000);
      const bucket = buckets[idx];
      if (bucket) {
        if (r.eventType === "earthquake") bucket.earthquake++;
        else if (r.eventType === "wildfire") bucket.wildfire++;
        else if (r.eventType === "volcano") bucket.volcano++;
        else if (r.eventType === "storm") bucket.storm++;
      }
    }
  }

  const topRegions = Array.from(regionCounts.entries())
    .map(([regionCode, count]) => ({ regionCode, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return {
    totalEvents: rows.length,
    deltaPct: computeDeltaPct(rows.length, previousPeriodCount),
    countsByType,
    activity24h: buckets,
    recentEvents: rows.slice(0, 6),
    mapPoints: rows.map((r) => ({
      id: r.id,
      eventType: r.eventType,
      title: r.title,
      lat: r.lat,
      lon: r.lon,
      mag: r.mag,
    })),
    topRegions,
  };
}

export async function getDashboardData(windowHours = 24) {
  const now = new Date();
  const from = new Date(now.getTime() - windowHours * 3600_000);
  const prevFrom = new Date(from.getTime() - windowHours * 3600_000);

  try {
    const [currentRows, prevCountRows, sourcesHealth] = await Promise.all([
      db
        .select({
          id: events.id,
          source: events.source,
          externalId: events.externalId,
          eventType: events.eventType,
          title: events.title,
          occurredAt: events.occurredAt,
          lat: events.lat,
          lon: events.lon,
          regionCode: events.regionCode,
          mag: earthquakeDetails.mag,
        })
        .from(events)
        .leftJoin(earthquakeDetails, eq(events.id, earthquakeDetails.eventId))
        .where(gte(events.occurredAt, from))
        .orderBy(desc(events.occurredAt))
        .limit(10000),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(events)
        .where(and(gte(events.occurredAt, prevFrom), lt(events.occurredAt, from))),
      getAllSourceHealth(),
    ]);

    const mapped: DashboardEventRow[] = currentRows.map((r) => ({
      ...r,
      occurredAt: r.occurredAt.toISOString(),
    }));

    if (mapped.length === 0) {
      const live = await getLiveFallbackSnapshot();
      return {
        stats: computeDashboardStats(live.dashboardRows, 0, now),
        sourcesHealth: live.sourcesHealth,
        dbAvailable: true,
      };
    }

    const stats = computeDashboardStats(
      mapped,
      prevCountRows[0]?.count ?? 0,
      now
    );

    return {
      stats,
      sourcesHealth,
      dbAvailable: true,
    };
  } catch {
    try {
      const live = await getLiveFallbackSnapshot();
      return {
        stats: computeDashboardStats(live.dashboardRows, 0, now),
        sourcesHealth: live.sourcesHealth,
        dbAvailable: false,
      };
    } catch {
      return {
        stats: computeDashboardStats([], 0, now),
        sourcesHealth: [],
        dbAvailable: false,
      };
    }
  }
}
