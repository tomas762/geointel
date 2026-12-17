import { fetchUsgsAllWeek } from "@/server/providers/usgs";
import { fetchEonetEvents } from "@/server/providers/eonet";
import { fetchNoaaActiveStorms } from "@/server/providers/noaa";
import { normalizeUsgsFeed } from "@/server/normalizers/usgs";
import { normalizeEonetResponse } from "@/server/normalizers/eonet";
import { normalizeNoaaStorms } from "@/server/normalizers/noaa";
import type { DashboardEventRow } from "./dashboard";
import type { EarthquakeRow } from "@/lib/analytics/earthquakes";

interface CachedLiveSnapshot {
  fetchedAt: number;
  dashboardRows: DashboardEventRow[];
  earthquakeRows: EarthquakeRow[];
  sourcesHealth: Array<{
    source: string;
    status: string;
    lastSuccessAt: string | null;
    lastLatencyMs: number | null;
  }>;
}

let cachedSnapshot: CachedLiveSnapshot | null = null;
const CACHE_TTL_MS = 60_000; // 1 minute

export async function getLiveFallbackSnapshot(
  forceRefresh = false
): Promise<CachedLiveSnapshot> {
  if (
    !forceRefresh &&
    cachedSnapshot &&
    Date.now() - cachedSnapshot.fetchedAt < CACHE_TTL_MS
  ) {
    return cachedSnapshot;
  }

  const dashboardRows: DashboardEventRow[] = [];
  const earthquakeRows: EarthquakeRow[] = [];
  const sourcesHealth: CachedLiveSnapshot["sourcesHealth"] = [];

  const usgsStart = Date.now();
  const eonetStart = Date.now();
  const noaaStart = Date.now();

  const [usgsRes, eonetRes, noaaRes] = await Promise.allSettled([
    fetchUsgsAllWeek(),
    fetchEonetEvents(),
    fetchNoaaActiveStorms(),
  ]);

  let seqId = 1;

  if (usgsRes.status === "fulfilled") {
    const items = normalizeUsgsFeed(usgsRes.value);
    for (const item of items) {
      const id = seqId++;
      const occurredIso = item.event.occurredAt.toISOString();
      dashboardRows.push({
        id,
        source: "usgs",
        externalId: item.event.externalId,
        eventType: "earthquake",
        title: item.event.title,
        occurredAt: occurredIso,
        lat: item.event.lat,
        lon: item.event.lon,
        regionCode: null,
        mag: item.detail.mag,
      });
      earthquakeRows.push({
        id,
        externalId: item.event.externalId,
        title: item.event.title,
        occurredAt: occurredIso,
        lat: item.event.lat,
        lon: item.event.lon,
        sourceUrl: item.event.sourceUrl,
        mag: item.detail.mag,
        magType: item.detail.magType,
        depthKm: item.detail.depthKm,
        place: item.detail.place,
        tsunami: item.detail.tsunami,
        alert: item.detail.alert,
        mmi: item.detail.mmi,
        sig: item.detail.sig,
      });
    }
    sourcesHealth.push({
      source: "usgs",
      status: "recent",
      lastSuccessAt: new Date().toISOString(),
      lastLatencyMs: Date.now() - usgsStart,
    });
  } else {
    sourcesHealth.push({
      source: "usgs",
      status: "unavailable",
      lastSuccessAt: null,
      lastLatencyMs: Date.now() - usgsStart,
    });
  }

  if (eonetRes.status === "fulfilled") {
    const items = normalizeEonetResponse(eonetRes.value);
    for (const item of items) {
      const id = seqId++;
      dashboardRows.push({
        id,
        source: "eonet",
        externalId: item.event.externalId,
        eventType: item.event.eventType,
        title: item.event.title,
        occurredAt: item.event.occurredAt.toISOString(),
        lat: item.event.lat,
        lon: item.event.lon,
        regionCode: null,
        mag: null,
      });
    }
    sourcesHealth.push({
      source: "eonet",
      status: "recent",
      lastSuccessAt: new Date().toISOString(),
      lastLatencyMs: Date.now() - eonetStart,
    });
  } else {
    sourcesHealth.push({
      source: "eonet",
      status: "unavailable",
      lastSuccessAt: null,
      lastLatencyMs: Date.now() - eonetStart,
    });
  }

  if (noaaRes.status === "fulfilled") {
    const items = normalizeNoaaStorms(noaaRes.value);
    for (const item of items) {
      const id = seqId++;
      dashboardRows.push({
        id,
        source: "noaa",
        externalId: item.event.externalId,
        eventType: "storm",
        title: item.event.title,
        occurredAt: item.event.occurredAt.toISOString(),
        lat: item.event.lat,
        lon: item.event.lon,
        regionCode: null,
        mag: null,
      });
    }
    sourcesHealth.push({
      source: "noaa",
      status: "recent",
      lastSuccessAt: new Date().toISOString(),
      lastLatencyMs: Date.now() - noaaStart,
    });
  } else {
    sourcesHealth.push({
      source: "noaa",
      status: "unavailable",
      lastSuccessAt: null,
      lastLatencyMs: Date.now() - noaaStart,
    });
  }

  dashboardRows.sort(
    (a, b) => new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime()
  );

  cachedSnapshot = {
    fetchedAt: Date.now(),
    dashboardRows,
    earthquakeRows,
    sourcesHealth,
  };

  return cachedSnapshot;
}
