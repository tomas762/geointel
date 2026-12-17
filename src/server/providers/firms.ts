import { fetchWithRetry } from "./http";

export type FirmsFetchResult =
  | { status: "unconfigured" }
  | { status: "ok"; csv: string };

export async function fetchFirmsWorldCsv(
  mapKey: string | undefined = process.env.FIRMS_MAP_KEY,
  source: "VIIRS_SNPP_NRT" | "MODIS_NRT" = "VIIRS_SNPP_NRT",
  dayRange = 1
): Promise<FirmsFetchResult> {
  const trimmed = mapKey?.trim();
  if (!trimmed) {
    return { status: "unconfigured" };
  }

  const url = `https://firms.modaps.eosdis.nasa.gov/api/area/csv/${encodeURIComponent(
    trimmed
  )}/${source}/world/${dayRange}`;

  const res = await fetchWithRetry(url, { timeoutMs: 15_000 });
  const csv = await res.text();
  return { status: "ok", csv };
}
