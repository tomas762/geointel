import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { earthquakeDetails, events } from "@/db/schema";
import {
  computeEarthquakeAnalytics,
  type EarthquakeRow,
} from "@/lib/analytics/earthquakes";
import { getLiveFallbackSnapshot } from "./live-fallback";

export async function getEarthquakesSafe(limit = 200) {
  try {
    const rows = await db
      .select({
        id: events.id,
        externalId: events.externalId,
        title: events.title,
        occurredAt: events.occurredAt,
        lat: events.lat,
        lon: events.lon,
        sourceUrl: events.sourceUrl,
        mag: earthquakeDetails.mag,
        magType: earthquakeDetails.magType,
        depthKm: earthquakeDetails.depthKm,
        place: earthquakeDetails.place,
        tsunami: earthquakeDetails.tsunami,
        alert: earthquakeDetails.alert,
        mmi: earthquakeDetails.mmi,
        sig: earthquakeDetails.sig,
      })
      .from(events)
      .leftJoin(earthquakeDetails, eq(events.id, earthquakeDetails.eventId))
      .where(eq(events.eventType, "earthquake"))
      .orderBy(desc(events.occurredAt))
      .limit(limit);

    const mapped: EarthquakeRow[] = rows.map((r) => ({
      ...r,
      occurredAt: r.occurredAt.toISOString(),
    }));

    if (mapped.length === 0) {
      const live = await getLiveFallbackSnapshot();
      return {
        items: live.earthquakeRows,
        analytics: computeEarthquakeAnalytics(live.earthquakeRows),
        dbAvailable: true,
      };
    }

    return {
      items: mapped,
      analytics: computeEarthquakeAnalytics(mapped),
      dbAvailable: true,
    };
  } catch {
    try {
      const live = await getLiveFallbackSnapshot();
      return {
        items: live.earthquakeRows,
        analytics: computeEarthquakeAnalytics(live.earthquakeRows),
        dbAvailable: false,
      };
    } catch {
      return {
        items: [],
        analytics: computeEarthquakeAnalytics([]),
        dbAvailable: false,
      };
    }
  }
}
