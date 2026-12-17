export interface ExportableEvent {
  id: number;
  source: string;
  externalId: string;
  eventType: string;
  title: string;
  occurredAt: string;
  lat: number;
  lon: number;
  mag?: number | null;
}

const FORMULA_PREFIX_RE = /^[=+\-@\t\r]/;

export function escapeCsvCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return "";
  let str = String(value);
  // Protect spreadsheets against CSV formula injection
  if (FORMULA_PREFIX_RE.test(str)) {
    str = `'${str}`;
  }
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function toCsv(events: ExportableEvent[]): string {
  const header = [
    "id",
    "source",
    "external_id",
    "event_type",
    "title",
    "occurred_at",
    "lat",
    "lon",
    "mag",
  ].join(",");

  const rows = events.map((e) =>
    [
      escapeCsvCell(e.id),
      escapeCsvCell(e.source),
      escapeCsvCell(e.externalId),
      escapeCsvCell(e.eventType),
      escapeCsvCell(e.title),
      escapeCsvCell(e.occurredAt),
      escapeCsvCell(e.lat),
      escapeCsvCell(e.lon),
      escapeCsvCell(e.mag ?? ""),
    ].join(",")
  );

  return [header, ...rows].join("\n");
}

export function toGeoJson(events: ExportableEvent[]) {
  return {
    type: "FeatureCollection" as const,
    features: events.map((e) => ({
      type: "Feature" as const,
      id: e.externalId,
      geometry: {
        type: "Point" as const,
        coordinates: [e.lon, e.lat] as [number, number],
      },
      properties: {
        id: e.id,
        source: e.source,
        externalId: e.externalId,
        eventType: e.eventType,
        title: e.title,
        occurredAt: e.occurredAt,
        mag: e.mag ?? null,
      },
    })),
  };
}
