import { describe, expect, it } from "vitest";
import {
  cToF,
  formatTemp,
  formatWind,
  kmhToMph,
} from "@/lib/weather/units";
import { degToCompass, describeWmoCode } from "@/lib/weather/wmo-codes";

describe("Weather units & WMO helpers", () => {
  it("converts Celsius to Fahrenheit and km/h to mph", () => {
    expect(cToF(0)).toBe(32);
    expect(cToF(100)).toBe(212);
    expect(kmhToMph(100)).toBeCloseTo(62.1371, 3);
    expect(formatTemp(20, "C")).toBe("20.0°C");
    expect(formatTemp(20, "F")).toBe("68.0°F");
    expect(formatWind(10, "kmh")).toBe("10.0 km/h");
    expect(formatWind(10, "mph")).toBe("6.2 mph");
  });

  it("maps WMO codes to EN and PT-PT labels and degrees to compass", () => {
    expect(describeWmoCode(0, "en")).toBe("Clear sky");
    expect(describeWmoCode(61, "pt-PT")).toBe("Chuva fraca");
    expect(degToCompass(0)).toBe("N");
    expect(degToCompass(225)).toBe("SW");
    expect(degToCompass(null)).toBe("—");
  });
});
