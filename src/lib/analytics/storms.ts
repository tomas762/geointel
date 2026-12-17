export interface ObservationPoint {
  observedAt: string;
  lat: number;
  lon: number;
  magnitudeValue?: number | null;
  magnitudeUnit?: string | null;
}

export interface HazardEventWithTrack {
  id: number;
  source: string;
  externalId: string;
  eventType: "volcano" | "storm";
  title: string;
  occurredAt: string;
  lat: number;
  lon: number;
  sourceUrl: string | null;
  observations: ObservationPoint[];
  classification?: string | null;
}

export function sortObservationsChronologically(
  obs: ObservationPoint[]
): ObservationPoint[] {
  return [...obs].sort(
    (a, b) =>
      new Date(a.observedAt).getTime() - new Date(b.observedAt).getTime()
  );
}

/**
 * NOAA NHC covers North Atlantic & Eastern/Central North Pacific (roughly lon -180 to 0, lat >= 0).
 */
export function isNoaaCoveredBasin(lat: number, lon: number): boolean {
  return lat >= 0 && lon >= -180 && lon <= 0;
}
