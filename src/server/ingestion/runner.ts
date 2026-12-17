import { fetchUsgsAllDay } from "@/server/providers/usgs";
import { fetchEonetEvents } from "@/server/providers/eonet";
import { fetchFirmsWorldCsv } from "@/server/providers/firms";
import { fetchNoaaActiveStorms } from "@/server/providers/noaa";
import { normalizeUsgsFeed } from "@/server/normalizers/usgs";
import { normalizeEonetResponse } from "@/server/normalizers/eonet";
import { normalizeFirmsCsv } from "@/server/normalizers/firms";
import { normalizeNoaaStorms } from "@/server/normalizers/noaa";
import {
  upsertEventWithObservations,
  upsertFireDetections,
} from "@/server/repositories/events";
import { recordIngestionRun } from "@/server/repositories/sources";

export interface ProviderRunResult {
  source: string;
  status: "ok" | "error" | "unconfigured";
  itemsProcessed: number;
  durationMs: number;
  error?: string;
}

export interface IngestionDeps {
  fetchUsgs: typeof fetchUsgsAllDay;
  fetchEonet: typeof fetchEonetEvents;
  fetchFirms: typeof fetchFirmsWorldCsv;
  fetchNoaa: typeof fetchNoaaActiveStorms;
}

const defaultDeps: IngestionDeps = {
  fetchUsgs: fetchUsgsAllDay,
  fetchEonet: fetchEonetEvents,
  fetchFirms: fetchFirmsWorldCsv,
  fetchNoaa: fetchNoaaActiveStorms,
};

async function runIsolated(
  source: string,
  fn: () => Promise<{ status: "ok" | "unconfigured"; itemsProcessed: number }>
): Promise<ProviderRunResult> {
  const start = Date.now();
  try {
    const res = await fn();
    const durationMs = Date.now() - start;
    await recordIngestionRun({
      source,
      status: res.status,
      durationMs,
      itemsProcessed: res.itemsProcessed,
    });
    return {
      source,
      status: res.status,
      itemsProcessed: res.itemsProcessed,
      durationMs,
    };
  } catch (err) {
    const durationMs = Date.now() - start;
    const message = err instanceof Error ? err.message : "Unknown error";
    await recordIngestionRun({
      source,
      status: "error",
      durationMs,
      itemsProcessed: 0,
      errorMessage: message,
    }).catch(() => {});
    return {
      source,
      status: "error",
      itemsProcessed: 0,
      durationMs,
      error: message,
    };
  }
}

export async function runAllProviders(
  deps: IngestionDeps = defaultDeps
): Promise<ProviderRunResult[]> {
  const tasks = [
    runIsolated("usgs", async () => {
      const feed = await deps.fetchUsgs();
      const normalized = normalizeUsgsFeed(feed);
      for (const item of normalized) {
        await upsertEventWithObservations(
          item.event,
          [item.observation],
          item.detail
        );
      }
      return { status: "ok", itemsProcessed: normalized.length };
    }),
    runIsolated("eonet", async () => {
      const res = await deps.fetchEonet();
      const normalized = normalizeEonetResponse(res);
      for (const item of normalized) {
        await upsertEventWithObservations(item.event, item.observations);
      }
      return { status: "ok", itemsProcessed: normalized.length };
    }),
    runIsolated("firms", async () => {
      const res = await deps.fetchFirms();
      if (res.status === "unconfigured") {
        return { status: "unconfigured", itemsProcessed: 0 };
      }
      const detections = normalizeFirmsCsv(res.csv);
      const count = await upsertFireDetections(detections);
      return { status: "ok", itemsProcessed: count };
    }),
    runIsolated("noaa", async () => {
      const res = await deps.fetchNoaa();
      const normalized = normalizeNoaaStorms(res);
      for (const item of normalized) {
        await upsertEventWithObservations(item.event, [item.observation]);
      }
      return { status: "ok", itemsProcessed: normalized.length };
    }),
  ];

  const settled = await Promise.allSettled(tasks);
  return settled.map((s, i) =>
    s.status === "fulfilled"
      ? s.value
      : {
          source: ["usgs", "eonet", "firms", "noaa"][i] ?? "unknown",
          status: "error",
          itemsProcessed: 0,
          durationMs: 0,
          error: s.reason instanceof Error ? s.reason.message : "Failed",
        }
  );
}
