export interface WildfireEventRow {
  id: number;
  externalId: string;
  title: string;
  occurredAt: string;
  lat: number;
  lon: number;
  sourceUrl: string | null;
}

export interface FireDetectionRow {
  id: number;
  lat: number;
  lon: number;
  acqAt: string;
  satellite: string | null;
  confidenceRaw: string | null;
  confidenceNumeric: number | null;
  frpMw: number | null;
}

export interface WildfireAnalytics {
  eonetEventCount: number;
  detectionCount: number;
  totalFrpMw: number;
  maxFrpMw: number | null;
  highConfidenceCount: number;
  trendByDay: Array<{ day: string; events: number; detections: number }>;
}

export function isHighConfidenceFire(
  confidenceRaw: string | null,
  confidenceNumeric: number | null
): boolean {
  if (typeof confidenceNumeric === "number") return confidenceNumeric >= 80;
  return confidenceRaw?.toLowerCase() === "h";
}

export function computeWildfireAnalytics(
  events: WildfireEventRow[],
  detections: FireDetectionRow[]
): WildfireAnalytics {
  let totalFrpMw = 0;
  let maxFrpMw: number | null = null;
  let highConfidenceCount = 0;

  const dayMap = new Map<string, { events: number; detections: number }>();

  for (const ev of events) {
    const day = new Date(ev.occurredAt).toISOString().slice(0, 10);
    const entry = dayMap.get(day) ?? { events: 0, detections: 0 };
    entry.events++;
    dayMap.set(day, entry);
  }

  for (const d of detections) {
    if (typeof d.frpMw === "number") {
      totalFrpMw += d.frpMw;
      if (maxFrpMw === null || d.frpMw > maxFrpMw) maxFrpMw = d.frpMw;
    }
    if (isHighConfidenceFire(d.confidenceRaw, d.confidenceNumeric)) {
      highConfidenceCount++;
    }
    const day = new Date(d.acqAt).toISOString().slice(0, 10);
    const entry = dayMap.get(day) ?? { events: 0, detections: 0 };
    entry.detections++;
    dayMap.set(day, entry);
  }

  const trendByDay = Array.from(dayMap.entries())
    .map(([day, counts]) => ({ day, ...counts }))
    .sort((a, b) => a.day.localeCompare(b.day))
    .slice(-14);

  return {
    eonetEventCount: events.length,
    detectionCount: detections.length,
    totalFrpMw: Number(totalFrpMw.toFixed(1)),
    maxFrpMw: maxFrpMw !== null ? Number(maxFrpMw.toFixed(1)) : null,
    highConfidenceCount,
    trendByDay,
  };
}
