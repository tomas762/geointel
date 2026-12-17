export interface EarthquakeRow {
  id: number;
  externalId: string;
  title: string;
  occurredAt: string;
  lat: number;
  lon: number;
  sourceUrl: string | null;
  mag: number | null;
  magType: string | null;
  depthKm: number | null;
  place: string | null;
  tsunami: boolean | null;
  alert: string | null;
  mmi: number | null;
  sig: number | null;
}

export interface DepthBin {
  label: string;
  count: number;
}

export interface EarthquakeAnalytics {
  totalCount: number;
  maxMag: number | null;
  avgDepthKm: number | null;
  tsunamiFlaggedCount: number;
  depthBins: DepthBin[];
  magSeries: Array<{ time: string; mag: number }>;
}

export function computeEarthquakeAnalytics(
  rows: EarthquakeRow[]
): EarthquakeAnalytics {
  let maxMag: number | null = null;
  let depthSum = 0;
  let depthCount = 0;
  let tsunamiFlaggedCount = 0;

  const bins = [
    { label: "0–35 km", count: 0 },
    { label: "35–70 km", count: 0 },
    { label: "70–300 km", count: 0 },
    { label: "300+ km", count: 0 },
  ];

  const magSeries: Array<{ time: string; mag: number }> = [];

  for (const r of rows) {
    if (typeof r.mag === "number") {
      if (maxMag === null || r.mag > maxMag) maxMag = r.mag;
      magSeries.push({
        time: new Date(r.occurredAt).toISOString().slice(11, 16),
        mag: r.mag,
      });
    }

    if (typeof r.depthKm === "number") {
      depthSum += r.depthKm;
      depthCount++;
      if (r.depthKm < 35) bins[0]!.count++;
      else if (r.depthKm < 70) bins[1]!.count++;
      else if (r.depthKm < 300) bins[2]!.count++;
      else bins[3]!.count++;
    }

    if (r.tsunami === true) {
      tsunamiFlaggedCount++;
    }
  }

  return {
    totalCount: rows.length,
    maxMag,
    avgDepthKm:
      depthCount > 0 ? Number((depthSum / depthCount).toFixed(1)) : null,
    tsunamiFlaggedCount,
    depthBins: bins,
    magSeries: magSeries.reverse(),
  };
}
