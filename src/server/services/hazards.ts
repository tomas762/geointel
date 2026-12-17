import { desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { eventObservations, events } from "@/db/schema";
import { fetchEonetEvents } from "@/server/providers/eonet";
import { fetchNoaaActiveStorms } from "@/server/providers/noaa";
import { normalizeEonetResponse } from "@/server/normalizers/eonet";
import { normalizeNoaaStorms } from "@/server/normalizers/noaa";
import {
  sortObservationsChronologically,
  type HazardEventWithTrack,
} from "@/lib/analytics/storms";

export async function getHazardsWithTracksSafe(
  targetType: "volcano" | "storm"
): Promise<HazardEventWithTrack[]> {
  try {
    const evRows = await db
      .select()
      .from(events)
      .where(eq(events.eventType, targetType))
      .orderBy(desc(events.occurredAt))
      .limit(150);

    if (evRows.length > 0) {
      const ids = evRows.map((e) => e.id);
      const obsRows = await db
        .select()
        .from(eventObservations)
        .where(inArray(eventObservations.eventId, ids));

      const obsByEvent = new Map<number, HazardEventWithTrack["observations"]>();
      for (const o of obsRows) {
        const list = obsByEvent.get(o.eventId) ?? [];
        list.push({
          observedAt: o.observedAt.toISOString(),
          lat: o.lat,
          lon: o.lon,
          magnitudeValue: o.magnitudeValue,
          magnitudeUnit: o.magnitudeUnit,
        });
        obsByEvent.set(o.eventId, list);
      }

      return evRows.map((e) => ({
        id: e.id,
        source: e.source,
        externalId: e.externalId,
        eventType: targetType,
        title: e.title,
        occurredAt: e.occurredAt.toISOString(),
        lat: e.lat,
        lon: e.lon,
        sourceUrl: e.sourceUrl,
        observations: sortObservationsChronologically(
          obsByEvent.get(e.id) ?? []
        ),
      }));
    }
  } catch {
    // Fall through to direct EONET/NOAA fetch when local DB is offline
  }

  const results: HazardEventWithTrack[] = [];
  let seqId = 1;

  try {
    const eonet = await fetchEonetEvents();
    const normalized = normalizeEonetResponse(eonet).filter(
      (item) => item.event.eventType === targetType
    );
    for (const item of normalized) {
      results.push({
        id: seqId++,
        source: "eonet",
        externalId: item.event.externalId,
        eventType: targetType,
        title: item.event.title,
        occurredAt: item.event.occurredAt.toISOString(),
        lat: item.event.lat,
        lon: item.event.lon,
        sourceUrl: item.event.sourceUrl,
        observations: sortObservationsChronologically(
          item.observations.map((o) => ({
            observedAt: o.observedAt.toISOString(),
            lat: o.lat,
            lon: o.lon,
            magnitudeValue: o.magnitudeValue,
            magnitudeUnit: o.magnitudeUnit,
          }))
        ),
      });
    }
  } catch {
    // Isolate EONET failure
  }

  if (targetType === "storm") {
    try {
      const noaa = await fetchNoaaActiveStorms();
      const normalized = normalizeNoaaStorms(noaa);
      for (const item of normalized) {
        results.push({
          id: seqId++,
          source: "noaa",
          externalId: item.event.externalId,
          eventType: "storm",
          title: item.event.title,
          occurredAt: item.event.occurredAt.toISOString(),
          lat: item.event.lat,
          lon: item.event.lon,
          sourceUrl: item.event.sourceUrl,
          classification:
            typeof item.event.rawProperties.classification === "string"
              ? item.event.rawProperties.classification
              : null,
          observations: [
            {
              observedAt: item.observation.observedAt.toISOString(),
              lat: item.observation.lat,
              lon: item.observation.lon,
              magnitudeValue: item.observation.magnitudeValue,
              magnitudeUnit: item.observation.magnitudeUnit,
            },
          ],
        });
      }
    } catch {
      // Isolate NOAA failure
    }
  }

  return results;
}
