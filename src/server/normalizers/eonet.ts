import type { EonetEvent, EonetResponse } from "../providers/eonet";
import type { EventType, NormalizedEvent, NormalizedObservation } from "./types";

export interface NormalizedEonetItem {
  event: NormalizedEvent;
  observations: NormalizedObservation[];
}

function mapEonetCategory(categories: EonetEvent["categories"]): EventType {
  const ids = new Set(categories.map((c) => c.id));
  if (ids.has("wildfires")) return "wildfire";
  if (ids.has("volcanoes")) return "volcano";
  if (ids.has("severeStorms")) return "storm";
  if (ids.has("earthquakes")) return "earthquake";
  return "other";
}

function centroidOfGeometry(
  geom: EonetEvent["geometry"][number]
): { lat: number; lon: number } | null {
  if (geom.type === "Point") {
    const coords = geom.coordinates as [number, number];
    return { lon: coords[0], lat: coords[1] };
  }
  const rings = geom.coordinates as Array<Array<[number, number]>>;
  const outer = rings[0];
  if (!outer || outer.length === 0) return null;
  let sumLon = 0;
  let sumLat = 0;
  for (const pt of outer) {
    sumLon += pt[0];
    sumLat += pt[1];
  }
  return {
    lon: sumLon / outer.length,
    lat: sumLat / outer.length,
  };
}

export function normalizeEonetResponse(
  response: EonetResponse
): NormalizedEonetItem[] {
  const items: NormalizedEonetItem[] = [];

  for (const raw of response.events) {
    const observations: NormalizedObservation[] = [];

    for (const geom of raw.geometry) {
      const center = centroidOfGeometry(geom);
      if (!center) continue;
      observations.push({
        observedAt: new Date(geom.date),
        lat: center.lat,
        lon: center.lon,
        geojson: {
          type: geom.type,
          coordinates: geom.coordinates,
        },
        magnitudeValue: geom.magnitudeValue ?? null,
        magnitudeUnit: geom.magnitudeUnit ?? null,
        rawProperties: {
          date: geom.date,
          magnitudeValue: geom.magnitudeValue ?? null,
          magnitudeUnit: geom.magnitudeUnit ?? null,
        },
      });
    }

    if (observations.length === 0) continue;

    // Sort chronologically so latest observation represents current position
    observations.sort(
      (a, b) => a.observedAt.getTime() - b.observedAt.getTime()
    );
    const latest = observations[observations.length - 1]!;
    const earliest = observations[0]!;

    const event: NormalizedEvent = {
      source: "eonet",
      externalId: raw.id,
      eventType: mapEonetCategory(raw.categories),
      title: raw.title,
      description: raw.description ?? null,
      status: raw.closed ? "closed" : "active",
      occurredAt: earliest.observedAt,
      updatedAtProvider: latest.observedAt,
      lat: latest.lat,
      lon: latest.lon,
      sourceUrl: raw.sources[0]?.url ?? raw.link,
      rawProperties: {
        categories: raw.categories,
        sources: raw.sources,
        closed: raw.closed ?? null,
      },
    };

    items.push({ event, observations });
  }

  return items;
}
