import { describe, expect, it } from "vitest";
import {
  bucketEventsByGranularity,
  computeCoverageRange,
  getUtcBucketKey,
  groupEventsByContinent,
  type AnalyticsEventInput,
} from "@/lib/analytics/time-buckets";

describe("Analytics time buckets and coverage", () => {
  it("computes UTC day, Monday-anchored week, and month buckets across year boundary", () => {
    // 2026-12-31 is Thursday -> Monday is 2026-12-28
    expect(getUtcBucketKey("2026-12-31T23:30:00Z", "day")).toBe("2026-12-31");
    expect(getUtcBucketKey("2026-12-31T23:30:00Z", "week")).toBe("2026-12-28");
    expect(getUtcBucketKey("2026-12-31T23:30:00Z", "month")).toBe("2026-12");

    // 2027-01-01 is Friday -> same Monday 2026-12-28!
    expect(getUtcBucketKey("2027-01-01T00:15:00Z", "week")).toBe("2026-12-28");
    expect(getUtcBucketKey("2027-01-01T00:15:00Z", "month")).toBe("2027-01");
  });

  it("buckets events, computes per-source coverage, and groups by continent", () => {
    const sample: AnalyticsEventInput[] = [
      {
        id: 1,
        source: "usgs",
        eventType: "earthquake",
        occurredAt: "2026-12-15T10:00:00Z",
        lat: 38.7,
        lon: -9.1,
      },
      {
        id: 2,
        source: "usgs",
        eventType: "earthquake",
        occurredAt: "2026-12-17T10:00:00Z",
        lat: 35.6,
        lon: 139.7,
      },
      {
        id: 3,
        source: "eonet",
        eventType: "wildfire",
        occurredAt: "2026-12-17T12:00:00Z",
        lat: 34.0,
        lon: -118.2,
      },
    ];

    const weekly = bucketEventsByGranularity(sample, "week");
    expect(weekly.length).toBe(1);
    expect(weekly[0]!.total).toBe(3);

    const coverage = computeCoverageRange(sample);
    const usgsCov = coverage.find((c) => c.source === "usgs");
    expect(usgsCov?.earliestAt).toBe("2026-12-15T10:00:00.000Z");
    expect(usgsCov?.latestAt).toBe("2026-12-17T10:00:00.000Z");

    const continents = groupEventsByContinent(sample);
    expect(continents.map((c) => c.continent)).toContain("Europe");
    expect(continents.map((c) => c.continent)).toContain("Asia");
    expect(continents.map((c) => c.continent)).toContain("North America");
  });
});
