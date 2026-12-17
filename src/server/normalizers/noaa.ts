import type { NoaaCurrentStorms } from "../providers/noaa";
import type { NormalizedEvent, NormalizedObservation } from "./types";

export interface NormalizedNoaaItem {
  event: NormalizedEvent;
  observation: NormalizedObservation;
}

export function normalizeNoaaStorms(
  data: NoaaCurrentStorms
): NormalizedNoaaItem[] {
  return data.activeStorms.map((storm) => {
    const observedAt = new Date(storm.lastUpdate);
    const validDate = Number.isNaN(observedAt.getTime())
      ? new Date()
      : observedAt;
    const intensityNum = storm.intensity ? Number(storm.intensity) : NaN;

    const event: NormalizedEvent = {
      source: "noaa",
      externalId: storm.id,
      eventType: "storm",
      title: `${storm.classification ?? "Storm"} ${storm.name}`.trim(),
      description: storm.binNumber ? `NHC ${storm.binNumber}` : null,
      status: "active",
      occurredAt: validDate,
      updatedAtProvider: validDate,
      lat: storm.latitudeNumeric,
      lon: storm.longitudeNumeric,
      sourceUrl: "https://www.nhc.noaa.gov/",
      rawProperties: { ...storm },
    };

    const observation: NormalizedObservation = {
      observedAt: validDate,
      lat: storm.latitudeNumeric,
      lon: storm.longitudeNumeric,
      geojson: {
        type: "Point",
        coordinates: [storm.longitudeNumeric, storm.latitudeNumeric],
      },
      magnitudeValue: Number.isNaN(intensityNum) ? null : intensityNum,
      magnitudeUnit: "kts",
      rawProperties: { ...storm },
    };

    return { event, observation };
  });
}
