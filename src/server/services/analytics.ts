import { desc } from "drizzle-orm";
import { db } from "@/db";
import { events } from "@/db/schema";
import {
  computeCoverageRange,
  groupEventsByContinent,
  type AnalyticsEventInput,
} from "@/lib/analytics/time-buckets";
import { getLiveFallbackSnapshot } from "./live-fallback";

export async function getAnalyticsDatasetSafe() {
  let rows: AnalyticsEventInput[] = [];

  try {
    const dbRows = await db
      .select({
        id: events.id,
        source: events.source,
        eventType: events.eventType,
        occurredAt: events.occurredAt,
        lat: events.lat,
        lon: events.lon,
        regionCode: events.regionCode,
      })
      .from(events)
      .orderBy(desc(events.occurredAt))
      .limit(5000);

    if (dbRows.length > 0) {
      rows = dbRows.map((r) => ({
        ...r,
        occurredAt: r.occurredAt.toISOString(),
      }));
    }
  } catch {
    // Fall through to live fallback
  }

  if (rows.length === 0) {
    try {
      const live = await getLiveFallbackSnapshot();
      rows = live.dashboardRows.map((r) => ({
        id: r.id,
        source: r.source,
        eventType: r.eventType,
        occurredAt: r.occurredAt,
        lat: r.lat,
        lon: r.lon,
        regionCode: r.regionCode,
      }));
    } catch {
      rows = [];
    }
  }

  return {
    events: rows,
    coverage: computeCoverageRange(rows),
    byContinent: groupEventsByContinent(rows),
  };
}
