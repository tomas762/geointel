import { describe, expect, it } from "vitest";
import {
  addRegionWithLimit,
  computeRegionComparison,
} from "@/lib/analytics/compare";
import type { AnalyticsEventInput } from "@/lib/analytics/time-buckets";

describe("Compare regions", () => {
  it("blocks adding a 5th region beyond MAX_COMPARE_REGIONS (4)", () => {
    const four = ["Europe", "North America", "Asia", "Africa"];
    expect(addRegionWithLimit(four, "Oceania")).toEqual(four);
    expect(addRegionWithLimit(["Europe"], "Asia")).toEqual(["Europe", "Asia"]);
  });

  it("computes counts, % of global, and area-normalized density", () => {
    const events: AnalyticsEventInput[] = [
      {
        id: 1,
        source: "usgs",
        eventType: "earthquake",
        occurredAt: "2026-12-17T10:00:00Z",
        lat: 38.7,
        lon: -9.1,
      },
      {
        id: 2,
        source: "eonet",
        eventType: "wildfire",
        occurredAt: "2026-12-17T12:00:00Z",
        lat: 34.0,
        lon: -118.2,
      },
    ];

    const res = computeRegionComparison(events, ["Europe", "North America"]);
    expect(res.rows.length).toBe(2);
    expect(res.rows[0]!.total).toBe(1);
    expect(res.rows[0]!.pctOfGlobal).toBe(50);
    expect(res.rows[0]!.perMillionKm2).toBeGreaterThan(0);
  });
});
