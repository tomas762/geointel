import { describe, expect, it } from "vitest";
import { parseSearchQuery } from "@/lib/search/parser";
import { parseSavedStore } from "@/lib/storage/saved";
import {
  escapeCsvCell,
  toCsv,
  toGeoJson,
} from "@/lib/exports/serializers";

describe("Search parser, saved storage, and export serializers", () => {
  it("parses coordinates, event IDs, and text queries", () => {
    expect(parseSearchQuery("38.7, -9.1")).toEqual({
      kind: "coords",
      lat: 38.7,
      lon: -9.1,
    });
    expect(parseSearchQuery("EONET_27088")).toEqual({
      kind: "event_id",
      id: "EONET_27088",
    });
    expect(parseSearchQuery("Portugal")).toEqual({
      kind: "text",
      query: "Portugal",
    });
    expect(parseSearchQuery("   ")).toEqual({ kind: "empty" });
  });

  it("handles corrupted localStorage safely in parseSavedStore", () => {
    expect(parseSavedStore("{broken json")).toEqual({
      version: 1,
      events: [],
      searches: [],
    });
    expect(parseSavedStore(JSON.stringify({ version: 99, foo: "bar" }))).toEqual({
      version: 1,
      events: [],
      searches: [],
    });
  });

  it("escapes CSV formula injection and builds valid GeoJSON FeatureCollection", () => {
    expect(escapeCsvCell("=CMD('calc')")).toBe("'=CMD('calc')");
    expect(escapeCsvCell("+1+1")).toBe("'+1+1");
    expect(escapeCsvCell("-2+3")).toBe("'-2+3");
    expect(escapeCsvCell("@SUM(A1)")).toBe("'@SUM(A1)");

    const csv = toCsv([
      {
        id: 1,
        source: "usgs",
        externalId: "us7000abc",
        eventType: "earthquake",
        title: "=HACK, Lisbon",
        occurredAt: "2026-12-17T10:00:00Z",
        lat: 38.7,
        lon: -9.1,
        mag: 4.2,
      },
    ]);
    expect(csv).toContain("\"'=HACK, Lisbon\"");

    const geo = toGeoJson([
      {
        id: 1,
        source: "usgs",
        externalId: "us7000abc",
        eventType: "earthquake",
        title: "Lisbon",
        occurredAt: "2026-12-17T10:00:00Z",
        lat: 38.7,
        lon: -9.1,
        mag: 4.2,
      },
    ]);
    expect(geo.type).toBe("FeatureCollection");
    expect(geo.features[0]!.geometry.coordinates).toEqual([-9.1, 38.7]);
  });
});
