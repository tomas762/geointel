export type ParsedSearchQuery =
  | { kind: "empty" }
  | { kind: "coords"; lat: number; lon: number }
  | { kind: "event_id"; id: string }
  | { kind: "text"; query: string };

const COORDS_RE =
  /^\s*(-?\d{1,2}(?:\.\d+)?)\s*[,;\s]\s*(-?\d{1,3}(?:\.\d+)?)\s*$/;

const EVENT_ID_RE = /^(EONET_\d+|[a-z]{2}\d{4,}[a-z0-9]*)$/i;

export function parseSearchQuery(raw: string): ParsedSearchQuery {
  const trimmed = raw.trim();
  if (!trimmed) return { kind: "empty" };

  const coordMatch = COORDS_RE.exec(trimmed);
  if (coordMatch) {
    const lat = Number(coordMatch[1]);
    const lon = Number(coordMatch[2]);
    if (lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180) {
      return { kind: "coords", lat, lon };
    }
  }

  if (EVENT_ID_RE.test(trimmed)) {
    return { kind: "event_id", id: trimmed };
  }

  return { kind: "text", query: trimmed };
}
