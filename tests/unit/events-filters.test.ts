import { describe, expect, it } from "vitest";
import { parseEventsExplorerFilters } from "@/lib/events/filters";

describe("Events Explorer URL filter parser", () => {
  it("parses valid URL params", () => {
    const f = parseEventsExplorerFilters({
      type: "earthquake",
      source: "usgs",
      minMag: "4.5",
      sort: "mag_desc",
      page: "2",
      q: "Japan",
    });
    expect(f.type).toBe("earthquake");
    expect(f.source).toBe("usgs");
    expect(f.minMag).toBe(4.5);
    expect(f.sort).toBe("mag_desc");
    expect(f.page).toBe(2);
    expect(f.q).toBe("Japan");
  });

  it("falls back to safe defaults on invalid params", () => {
    const f = parseEventsExplorerFilters({
      type: "invalid_type",
      page: "-5",
    });
    expect(f.type).toBe("all");
    expect(f.page).toBe(1);
    expect(f.sort).toBe("occurred_desc");
  });
});
