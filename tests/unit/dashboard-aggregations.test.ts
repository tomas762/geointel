import { describe, expect, it } from "vitest";
import {
  computeDashboardStats,
  computeDeltaPct,
  type DashboardEventRow,
} from "@/server/services/dashboard";

describe("Dashboard aggregations", () => {
  it("hides delta (returns null) when previous period has 0 events", () => {
    expect(computeDeltaPct(15, 0)).toBeNull();
    expect(computeDeltaPct(0, 0)).toBeNull();
  });

  it("computes accurate percentage delta when previous period has events", () => {
    expect(computeDeltaPct(150, 100)).toBe(50);
    expect(computeDeltaPct(75, 100)).toBe(-25);
  });

  it("aggregates counts by type, 24h hourly buckets, and top regions", () => {
    const now = new Date("2026-12-17T17:30:00Z");
    const rows: DashboardEventRow[] = [
      {
        id: 1,
        source: "usgs",
        externalId: "eq1",
        eventType: "earthquake",
        title: "M 5.2 Pacific",
        occurredAt: "2026-12-17T17:10:00Z",
        lat: 10,
        lon: -120,
        regionCode: "US",
        mag: 5.2,
      },
      {
        id: 2,
        source: "eonet",
        externalId: "wf1",
        eventType: "wildfire",
        title: "Forest Fire",
        occurredAt: "2026-12-17T16:20:00Z",
        lat: 40,
        lon: -8,
        regionCode: "PT",
        mag: null,
      },
      {
        id: 3,
        source: "eonet",
        externalId: "wf2",
        eventType: "wildfire",
        title: "Brush Fire",
        occurredAt: "2026-12-17T16:45:00Z",
        lat: 41,
        lon: -7,
        regionCode: "PT",
        mag: null,
      },
    ];

    const stats = computeDashboardStats(rows, 2, now);
    expect(stats.totalEvents).toBe(3);
    expect(stats.deltaPct).toBe(50);
    expect(stats.countsByType.earthquake).toBe(1);
    expect(stats.countsByType.wildfire).toBe(2);
    expect(stats.activity24h.length).toBe(24);
    expect(stats.activity24h[23]!.earthquake).toBe(1);
    expect(stats.activity24h[22]!.wildfire).toBe(2);
    expect(stats.topRegions[0]).toEqual({ regionCode: "PT", count: 2 });
  });
});
