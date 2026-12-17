import { describe, expect, it } from "vitest";
import {
  computeWildfireAnalytics,
  isHighConfidenceFire,
} from "@/lib/analytics/wildfires";

describe("Wildfire analytics", () => {
  it("evaluates high confidence for both categorical 'h' and numeric >= 80", () => {
    expect(isHighConfidenceFire("h", null)).toBe(true);
    expect(isHighConfidenceFire("n", null)).toBe(false);
    expect(isHighConfidenceFire("85", 85)).toBe(true);
    expect(isHighConfidenceFire("60", 60)).toBe(false);
  });

  it("computes FRP totals, max FRP, and daily trend buckets", () => {
    const res = computeWildfireAnalytics(
      [
        {
          id: 1,
          externalId: "EONET_WF1",
          title: "Brush Fire",
          occurredAt: "2026-12-17T10:00:00Z",
          lat: 40,
          lon: -8,
          sourceUrl: null,
        },
      ],
      [
        {
          id: 1,
          lat: 40.1,
          lon: -8.1,
          acqAt: "2026-12-17T12:00:00Z",
          satellite: "VIIRS",
          confidenceRaw: "h",
          confidenceNumeric: null,
          frpMw: 42.5,
        },
        {
          id: 2,
          lat: 40.2,
          lon: -8.2,
          acqAt: "2026-12-17T13:00:00Z",
          satellite: "MODIS",
          confidenceRaw: "50",
          confidenceNumeric: 50,
          frpMw: 10.0,
        },
      ]
    );

    expect(res.eonetEventCount).toBe(1);
    expect(res.detectionCount).toBe(2);
    expect(res.totalFrpMw).toBe(52.5);
    expect(res.maxFrpMw).toBe(42.5);
    expect(res.highConfidenceCount).toBe(1);
    expect(res.trendByDay).toEqual([
      { day: "2026-12-17", events: 1, detections: 2 },
    ]);
  });
});
