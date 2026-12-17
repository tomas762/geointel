import { describe, expect, it } from "vitest";
import {
  isNoaaCoveredBasin,
  sortObservationsChronologically,
} from "@/lib/analytics/storms";

describe("Volcano & Storm helpers", () => {
  it("sorts multi-observation track chronologically (1 event -> N observations)", () => {
    const sorted = sortObservationsChronologically([
      { observedAt: "2026-12-13T00:00:00Z", lat: -8.3, lon: -167.9 },
      { observedAt: "2026-12-11T18:00:00Z", lat: -7.7, lon: -171.5 },
      { observedAt: "2026-12-12T12:00:00Z", lat: -7.8, lon: -169.7 },
    ]);

    expect(sorted.map((o) => o.observedAt)).toEqual([
      "2026-12-11T18:00:00Z",
      "2026-12-12T12:00:00Z",
      "2026-12-13T00:00:00Z",
    ]);
  });

  it("identifies NOAA NHC basin coverage accurately", () => {
    // Atlantic & Eastern Pacific -> covered
    expect(isNoaaCoveredBasin(25, -70)).toBe(true);
    expect(isNoaaCoveredBasin(15, -120)).toBe(true);
    // South Pacific / Indian Ocean -> outside NHC basin
    expect(isNoaaCoveredBasin(-15, 165)).toBe(false);
    expect(isNoaaCoveredBasin(15, 70)).toBe(false);
  });
});
