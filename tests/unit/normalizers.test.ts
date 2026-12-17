import fs from "fs";
import path from "path";
import { describe, expect, it } from "vitest";
import { usgsFeedSchema } from "@/server/providers/usgs";
import { eonetResponseSchema } from "@/server/providers/eonet";
import { openMeteoForecastSchema } from "@/server/providers/openmeteo";
import { noaaCurrentStormsSchema } from "@/server/providers/noaa";
import { normalizeUsgsFeed } from "@/server/normalizers/usgs";
import { normalizeEonetResponse } from "@/server/normalizers/eonet";
import { normalizeFirmsCsv } from "@/server/normalizers/firms";
import { normalizeOpenMeteoForecast } from "@/server/normalizers/openmeteo";
import { normalizeNoaaStorms } from "@/server/normalizers/noaa";

function readFixture(name: string): unknown {
  const filePath = path.resolve(process.cwd(), "fixtures/raw", name);
  return JSON.parse(fs.readFileSync(filePath, "utf8")) as unknown;
}

describe("Data normalizers with real fixtures", () => {
  it("normalizes real USGS fixture and preserves null mmi/alert", () => {
    const feed = usgsFeedSchema.parse(readFixture("usgs_fdsn_sample.geojson"));
    const items = normalizeUsgsFeed(feed);

    expect(items.length).toBe(5);
    const first = items[0]!;
    expect(first.event.source).toBe("usgs");
    expect(first.event.eventType).toBe("earthquake");
    expect(first.detail.mag).toBe(1.8);
    expect(first.detail.mmi).toBeNull();
    expect(first.detail.alert).toBeNull();
    expect(first.detail.tsunami).toBe(false);

    const second = items[1]!;
    expect(second.detail.mmi).toBeCloseTo(2.387, 3);
  });

  it("normalizes real EONET fixture (1 event -> N observations) and Polygon geometries", () => {
    const res = eonetResponseSchema.parse(readFixture("eonet_events.json"));
    const items = normalizeEonetResponse(res);

    expect(items.length).toBeGreaterThan(0);
    const storm = items.find((i) => i.event.externalId === "EONET_27088");
    expect(storm).toBeDefined();
    expect(storm!.observations.length).toBeGreaterThan(1);
    expect(storm!.event.eventType).toBe("storm");

    // Polygon geometry edge case
    const polyEvent = eonetResponseSchema.parse({
      events: [
        {
          id: "EONET_POLY_1",
          title: "Polygon Wildfire",
          link: "https://eonet.gsfc.nasa.gov/api/v3/events/EONET_POLY_1",
          categories: [{ id: "wildfires", title: "Wildfires" }],
          sources: [{ id: "IRWIN", url: "https://example.com" }],
          geometry: [
            {
              date: "2026-12-17T10:00:00Z",
              type: "Polygon",
              coordinates: [
                [
                  [-8.0, 40.0],
                  [-8.0, 41.0],
                  [-7.0, 41.0],
                  [-7.0, 40.0],
                ],
              ],
            },
          ],
        },
      ],
    });
    const polyNormalized = normalizeEonetResponse(polyEvent);
    expect(polyNormalized[0]!.event.lat).toBeCloseTo(40.5);
    expect(polyNormalized[0]!.event.lon).toBeCloseTo(-7.5);
    expect(polyNormalized[0]!.observations[0]!.geojson.type).toBe("Polygon");
  });

  it("parses FIRMS CSV with categorical (h/n/l) and numeric confidence", () => {
    const csv = [
      "latitude,longitude,brightness,scan,track,acq_date,acq_time,satellite,instrument,confidence,version,bright_t31,frp,daynight",
      "40.123,-7.456,340.5,0.4,0.4,2026-12-17,1345,N,VIIRS,h,2.0NRT,295.1,42.8,D",
      "40.500,-7.900,320.0,1.0,1.0,2026-12-17,0210,Terra,MODIS,85,6.1NRT,290.0,15.2,N",
    ].join("\n");

    const detections = normalizeFirmsCsv(csv);
    expect(detections.length).toBe(2);
    expect(detections[0]!.confidenceRaw).toBe("h");
    expect(detections[0]!.confidenceNumeric).toBeNull();
    expect(detections[0]!.frpMw).toBe(42.8);
    expect(detections[1]!.confidenceRaw).toBe("85");
    expect(detections[1]!.confidenceNumeric).toBe(85);
  });

  it("normalizes real Open-Meteo forecast and NOAA NHC fixtures", () => {
    const forecast = openMeteoForecastSchema.parse(
      readFixture("openmeteo_forecast.json")
    );
    const snap = normalizeOpenMeteoForecast(forecast);
    expect(snap.timezone).toBe("Europe/Lisbon");
    expect(snap.temperatureC).toBe(12.7);

    const noaa = noaaCurrentStormsSchema.parse(
      readFixture("noaa_nhc_current.json")
    );
    expect(normalizeNoaaStorms(noaa)).toEqual([]);
  });
});
