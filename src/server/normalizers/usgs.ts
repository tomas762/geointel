import type { UsgsFeed } from "../providers/usgs";
import type {
  NormalizedEarthquakeDetail,
  NormalizedEvent,
  NormalizedObservation,
} from "./types";

export interface NormalizedUsgsItem {
  event: NormalizedEvent;
  detail: NormalizedEarthquakeDetail;
  observation: NormalizedObservation;
}

export function normalizeUsgsFeed(feed: UsgsFeed): NormalizedUsgsItem[] {
  return feed.features.map((feature) => {
    const [lon, lat, depthKm] = feature.geometry.coordinates;
    const props = feature.properties;
    const occurredAt = new Date(props.time);
    const updatedAtProvider =
      typeof props.updated === "number" ? new Date(props.updated) : null;

    const event: NormalizedEvent = {
      source: "usgs",
      externalId: feature.id,
      eventType: "earthquake",
      title: props.title ?? props.place ?? `Earthquake ${feature.id}`,
      description: props.place ?? null,
      status: "active",
      occurredAt,
      updatedAtProvider,
      lat,
      lon,
      sourceUrl: props.url ?? null,
      rawProperties: { ...props },
    };

    const detail: NormalizedEarthquakeDetail = {
      mag: props.mag ?? null,
      magType: props.magType ?? null,
      depthKm: typeof depthKm === "number" ? depthKm : null,
      place: props.place ?? null,
      tsunami:
        typeof props.tsunami === "number" ? props.tsunami === 1 : null,
      alert: props.alert ?? null,
      mmi: typeof props.mmi === "number" ? props.mmi : null,
      sig: typeof props.sig === "number" ? props.sig : null,
    };

    const observation: NormalizedObservation = {
      observedAt: occurredAt,
      lat,
      lon,
      geojson: {
        type: "Point",
        coordinates: [lon, lat],
      },
      magnitudeValue: props.mag ?? null,
      magnitudeUnit: props.magType ?? "mag",
      rawProperties: { ...props },
    };

    return { event, detail, observation };
  });
}
