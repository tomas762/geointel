import { describe, expect, it } from "vitest";
import {
  capMarkersByPriority,
  isPointInSelection,
} from "@/lib/geo/selection";
import { parseMapFilters } from "@/lib/geo/filters";

describe("Geo selection, marker capping, and map filters", () => {
  it("filters points inside bbox, radius (Turf), and polygon (Turf)", () => {
    // Lisbon: 38.72, -9.14; Tokyo: 35.68, 139.69
    expect(
      isPointInSelection(38.72, -9.14, {
        mode: "bbox",
        bbox: [-10, 36, -6, 42],
      })
    ).toBe(true);
    expect(
      isPointInSelection(35.68, 139.69, {
        mode: "bbox",
        bbox: [-10, 36, -6, 42],
      })
    ).toBe(false);

    // Radius 500km around Lisbon
    expect(
      isPointInSelection(41.15, -8.61, {
        mode: "radius",
        center: [-9.14, 38.72],
        radiusKm: 500,
      })
    ).toBe(true);

    // Polygon around Iberia
    expect(
      isPointInSelection(40.4, -3.7, {
        mode: "polygon",
        ring: [
          [-10, 36],
          [3, 36],
          [3, 44],
          [-10, 44],
        ],
      })
    ).toBe(true);
  });

  it("caps markers by magnitude and recency", () => {
    const items = [
      { id: 1, mag: 2.0, occurredAt: "2026-12-17T10:00:00Z" },
      { id: 2, mag: 6.5, occurredAt: "2026-12-17T08:00:00Z" },
      { id: 3, mag: 4.1, occurredAt: "2026-12-17T12:00:00Z" },
    ];
    const capped = capMarkersByPriority(items, 2);
    expect(capped.map((i) => i.id)).toEqual([2, 3]);
  });

  it("parses and sanitizes URL map filters with Zod", () => {
    const valid = parseMapFilters({ window: "7d", minMag: "4.5", q: "Japan" });
    expect(valid.window).toBe("7d");
    expect(valid.minMag).toBe(4.5);
    expect(valid.q).toBe("Japan");

    const invalid = parseMapFilters({ window: "999y", minMag: "abc" });
    expect(invalid.window).toBe("24h");
    expect(invalid.minMag).toBe(0);
  });
});
