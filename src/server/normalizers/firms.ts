import type { NormalizedFireDetection } from "./types";

function parseConfidence(raw: string | undefined): {
  confidenceRaw: string | null;
  confidenceNumeric: number | null;
} {
  if (!raw) return { confidenceRaw: null, confidenceNumeric: null };
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed) return { confidenceRaw: null, confidenceNumeric: null };

  const asNum = Number(trimmed);
  if (!Number.isNaN(asNum)) {
    return { confidenceRaw: trimmed, confidenceNumeric: asNum };
  }

  // VIIRS uses categorical confidence: h (high), n (nominal), l (low)
  return { confidenceRaw: trimmed, confidenceNumeric: null };
}

function parseAcqTimestamp(acqDate: string, acqTime: string): Date {
  const padded = acqTime.padStart(4, "0");
  const hh = padded.slice(0, 2);
  const mm = padded.slice(2, 4);
  return new Date(`${acqDate}T${hh}:${mm}:00Z`);
}

export function normalizeFirmsCsv(csv: string): NormalizedFireDetection[] {
  const lines = csv
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) return [];

  const headers = lines[0]!.split(",").map((h) => h.trim().toLowerCase());
  const idx = (name: string) => headers.indexOf(name);

  const latIdx = idx("latitude");
  const lonIdx = idx("longitude");
  const dateIdx = idx("acq_date");
  const timeIdx = idx("acq_time");

  if (latIdx === -1 || lonIdx === -1 || dateIdx === -1 || timeIdx === -1) {
    return [];
  }

  const satIdx = idx("satellite");
  const instIdx = idx("instrument");
  const confIdx = idx("confidence");
  const frpIdx = idx("frp");
  const brightIdx = idx("brightness") !== -1 ? idx("brightness") : idx("bright_ti4");
  const dnIdx = idx("daynight");

  const results: NormalizedFireDetection[] = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i]!.split(",");
    const lat = Number(cols[latIdx]);
    const lon = Number(cols[lonIdx]);
    const acqDate = cols[dateIdx]?.trim();
    const acqTime = cols[timeIdx]?.trim();

    if (Number.isNaN(lat) || Number.isNaN(lon) || !acqDate || !acqTime) {
      continue;
    }

    const acqAt = parseAcqTimestamp(acqDate, acqTime);
    if (Number.isNaN(acqAt.getTime())) continue;

    const satellite = satIdx !== -1 ? cols[satIdx]?.trim() || null : null;
    const instrument = instIdx !== -1 ? cols[instIdx]?.trim() || null : null;
    const { confidenceRaw, confidenceNumeric } = parseConfidence(
      confIdx !== -1 ? cols[confIdx] : undefined
    );
    const frpVal = frpIdx !== -1 ? Number(cols[frpIdx]) : NaN;
    const brightVal = brightIdx !== -1 ? Number(cols[brightIdx]) : NaN;
    const daynight = dnIdx !== -1 ? cols[dnIdx]?.trim() || null : null;

    const externalId = `${lat.toFixed(4)}_${lon.toFixed(4)}_${acqDate}_${acqTime}_${satellite ?? "unk"}`;

    results.push({
      source: "firms",
      externalId,
      lat,
      lon,
      acqAt,
      satellite,
      instrument,
      confidenceRaw,
      confidenceNumeric,
      frpMw: Number.isNaN(frpVal) ? null : frpVal,
      brightness: Number.isNaN(brightVal) ? null : brightVal,
      daynight,
    });
  }

  return results;
}
