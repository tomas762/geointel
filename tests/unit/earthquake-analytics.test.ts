import { describe, expect, it } from "vitest";
import {
  computeEarthquakeAnalytics,
  type EarthquakeRow,
} from "@/lib/analytics/earthquakes";

describe("Earthquake analytics", () => {
  it("computes depth bins, max magnitude, avg depth, and handles null mmi / false tsunami", () => {
    const rows: EarthquakeRow[] = [
      {
        id: 1,
        externalId: "eq1",
        title: "Shallow EQ",
        occurredAt: "2026-12-17T10:00:00Z",
        lat: 38,
        lon: -9,
        sourceUrl: null,
        mag: 3.2,
        magType: "ml",
        depthKm: 12.0,
        place: "Lisbon",
        tsunami: false,
        alert: null,
        mmi: null,
        sig: 100,
      },
      {
        id: 2,
        externalId: "eq2",
        title: "Intermediate EQ",
        occurredAt: "2026-12-17T11:00:00Z",
        lat: 35,
        lon: 140,
        sourceUrl: null,
        mag: 6.4,
        magType: "mww",
        depthKm: 120.0,
        place: "Japan",
        tsunami: true,
        alert: "green",
        mmi: 4.5,
        sig: 600,
      },
      {
        id: 3,
        externalId: "eq3",
        title: "Deep EQ",
        occurredAt: "2026-12-17T12:00:00Z",
        lat: -20,
        lon: -175,
        sourceUrl: null,
        mag: 4.8,
        magType: "mb",
        depthKm: 450.0,
        place: "Tonga",
        tsunami: false,
        alert: null,
        mmi: null,
        sig: 350,
      },
    ];

    const res = computeEarthquakeAnalytics(rows);
    expect(res.totalCount).toBe(3);
    expect(res.maxMag).toBe(6.4);
    expect(res.avgDepthKm).toBe(194);
    expect(res.tsunamiFlaggedCount).toBe(1);
    expect(res.depthBins).toEqual([
      { label: "0–35 km", count: 1 },
      { label: "35–70 km", count: 0 },
      { label: "70–300 km", count: 1 },
      { label: "300+ km", count: 1 },
    ]);
  });
});
