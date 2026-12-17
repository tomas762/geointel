import { booleanPointInPolygon, distance, point, polygon } from "@turf/turf";

export type RegionSelection =
  | { mode: "none" }
  | { mode: "bbox"; bbox: [number, number, number, number] }
  | { mode: "radius"; center: [number, number]; radiusKm: number }
  | { mode: "polygon"; ring: Array<[number, number]> };

export function isPointInSelection(
  lat: number,
  lon: number,
  selection: RegionSelection
): boolean {
  if (selection.mode === "none") return true;

  if (selection.mode === "bbox") {
    const [minLon, minLat, maxLon, maxLat] = selection.bbox;
    return lon >= minLon && lon <= maxLon && lat >= minLat && lat <= maxLat;
  }

  if (selection.mode === "radius") {
    const d = distance(point([lon, lat]), point(selection.center), {
      units: "kilometers",
    });
    return d <= selection.radiusKm;
  }

  if (selection.mode === "polygon") {
    if (selection.ring.length < 3) return false;
    const closed = [...selection.ring];
    const first = closed[0]!;
    const last = closed[closed.length - 1]!;
    if (first[0] !== last[0] || first[1] !== last[1]) {
      closed.push(first);
    }
    return booleanPointInPolygon(point([lon, lat]), polygon([closed]));
  }

  return true;
}

export function capMarkersByPriority<
  T extends { mag?: number | null; occurredAt: string },
>(items: T[], maxCount = 2000): T[] {
  if (items.length <= maxCount) return items;
  return [...items]
    .sort((a, b) => {
      const magA = a.mag ?? 0;
      const magB = b.mag ?? 0;
      if (magA !== magB) return magB - magA;
      return (
        new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime()
      );
    })
    .slice(0, maxCount);
}

export function detectWebGLSupport(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      canvas.getContext("webgl2") ||
        canvas.getContext("webgl") ||
        canvas.getContext("experimental-webgl")
    );
  } catch {
    return false;
  }
}
