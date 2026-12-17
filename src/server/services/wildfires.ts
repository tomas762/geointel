import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { events, fireDetections } from "@/db/schema";
import {
  computeWildfireAnalytics,
  type FireDetectionRow,
  type WildfireEventRow,
} from "@/lib/analytics/wildfires";
import { getLiveFallbackSnapshot } from "./live-fallback";

export async function getWildfiresSafe() {
  const firmsConfigured = Boolean(process.env.FIRMS_MAP_KEY?.trim());

  try {
    const [evRows, detRows] = await Promise.all([
      db
        .select({
          id: events.id,
          externalId: events.externalId,
          title: events.title,
          occurredAt: events.occurredAt,
          lat: events.lat,
          lon: events.lon,
          sourceUrl: events.sourceUrl,
        })
        .from(events)
        .where(eq(events.eventType, "wildfire"))
        .orderBy(desc(events.occurredAt))
        .limit(300),
      db
        .select({
          id: fireDetections.id,
          lat: fireDetections.lat,
          lon: fireDetections.lon,
          acqAt: fireDetections.acqAt,
          satellite: fireDetections.satellite,
          confidenceRaw: fireDetections.confidenceRaw,
          confidenceNumeric: fireDetections.confidenceNumeric,
          frpMw: fireDetections.frpMw,
        })
        .from(fireDetections)
        .orderBy(desc(fireDetections.acqAt))
        .limit(500),
    ]);

    if (evRows.length === 0 && detRows.length === 0) {
      const live = await getLiveFallbackSnapshot();
      const wfEvents: WildfireEventRow[] = live.dashboardRows
        .filter((r) => r.eventType === "wildfire")
        .map((r) => ({
          id: r.id,
          externalId: r.externalId,
          title: r.title,
          occurredAt: r.occurredAt,
          lat: r.lat,
          lon: r.lon,
          sourceUrl: `https://eonet.gsfc.nasa.gov/api/v3/events/${r.externalId}`,
        }));

      return {
        events: wfEvents,
        detections: [] as FireDetectionRow[],
        analytics: computeWildfireAnalytics(wfEvents, []),
        firmsConfigured,
      };
    }

    const mappedEvents: WildfireEventRow[] = evRows.map((r) => ({
      ...r,
      occurredAt: r.occurredAt.toISOString(),
    }));
    const mappedDetections: FireDetectionRow[] = detRows.map((r) => ({
      ...r,
      acqAt: r.acqAt.toISOString(),
    }));

    return {
      events: mappedEvents,
      detections: mappedDetections,
      analytics: computeWildfireAnalytics(mappedEvents, mappedDetections),
      firmsConfigured,
    };
  } catch {
    try {
      const live = await getLiveFallbackSnapshot();
      const wfEvents: WildfireEventRow[] = live.dashboardRows
        .filter((r) => r.eventType === "wildfire")
        .map((r) => ({
          id: r.id,
          externalId: r.externalId,
          title: r.title,
          occurredAt: r.occurredAt,
          lat: r.lat,
          lon: r.lon,
          sourceUrl: `https://eonet.gsfc.nasa.gov/api/v3/events/${r.externalId}`,
        }));

      return {
        events: wfEvents,
        detections: [] as FireDetectionRow[],
        analytics: computeWildfireAnalytics(wfEvents, []),
        firmsConfigured,
      };
    } catch {
      return {
        events: [],
        detections: [],
        analytics: computeWildfireAnalytics([], []),
        firmsConfigured,
      };
    }
  }
}
