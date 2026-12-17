export type TempUnit = "C" | "F";
export type WindUnit = "kmh" | "mph";

export function cToF(celsius: number): number {
  return (celsius * 9) / 5 + 32;
}

export function kmhToMph(kmh: number): number {
  return kmh * 0.621371;
}

export function convertTemp(celsius: number, unit: TempUnit): number {
  return unit === "F" ? cToF(celsius) : celsius;
}

export function formatTemp(celsius: number, unit: TempUnit, decimals = 1): string {
  const val = convertTemp(celsius, unit);
  return `${val.toFixed(decimals)}°${unit}`;
}

export function formatWind(kmh: number, unit: WindUnit): string {
  const val = unit === "mph" ? kmhToMph(kmh) : kmh;
  const label = unit === "mph" ? "mph" : "km/h";
  return `${val.toFixed(1)} ${label}`;
}
