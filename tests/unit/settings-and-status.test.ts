import { describe, expect, it } from "vitest";
import {
  DEFAULT_SETTINGS,
  formatUptimeOrEmpty,
  parseSettings,
} from "@/lib/storage/settings";

describe("Settings & Status helpers", () => {
  it("parses valid settings and falls back cleanly on corrupted storage", () => {
    expect(parseSettings("{bad json")).toEqual(DEFAULT_SETTINGS);
    expect(
      parseSettings(
        JSON.stringify({
          version: 1,
          timezone: "local",
          units: "imperial",
          autoRefreshSec: 30,
          reducedMotion: true,
        })
      )
    ).toEqual({
      version: 1,
      timezone: "local",
      units: "imperial",
      autoRefreshSec: 30,
      reducedMotion: true,
    });
  });

  it("never invents 100% uptime when no measurements exist", () => {
    expect(formatUptimeOrEmpty(null)).toBe("No measurements");
    expect(formatUptimeOrEmpty(98.5)).toBe("98.50%");
  });
});
