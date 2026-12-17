import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { dataSources, ingestionRuns, sourceHealth } from "@/db/schema";

export async function recordIngestionRun(params: {
  source: string;
  status: "ok" | "error" | "unconfigured";
  durationMs: number;
  itemsProcessed: number;
  errorMessage?: string;
}) {
  await db.insert(ingestionRuns).values({
    source: params.source,
    status: params.status,
    finishedAt: new Date(),
    durationMs: params.durationMs,
    itemsProcessed: params.itemsProcessed,
    errorMessage: params.errorMessage ?? null,
  });

  const healthStatus =
    params.status === "ok"
      ? "recent"
      : params.status === "unconfigured"
        ? "unconfigured"
        : "unavailable";

  await db
    .insert(sourceHealth)
    .values({
      source: params.source,
      status: healthStatus,
      lastSuccessAt: params.status === "ok" ? new Date() : null,
      lastAttemptAt: new Date(),
      lastLatencyMs: params.durationMs,
      lastError: params.errorMessage ?? null,
    })
    .onConflictDoUpdate({
      target: [sourceHealth.source],
      set: {
        status: healthStatus,
        ...(params.status === "ok" ? { lastSuccessAt: new Date() } : {}),
        lastAttemptAt: new Date(),
        lastLatencyMs: params.durationMs,
        lastError: params.errorMessage ?? null,
      },
    });
}

export async function getAllSourceHealth() {
  const healthRows = await db.select().from(sourceHealth);
  const runs = await db
    .select()
    .from(ingestionRuns)
    .orderBy(desc(ingestionRuns.startedAt))
    .limit(100);

  return healthRows.map((h) => {
    const sourceRuns = runs.filter((r) => r.source === h.source);
    const total = sourceRuns.length;
    const okCount = sourceRuns.filter((r) => r.status === "ok").length;
    const avgLatencyMs =
      total > 0
        ? Math.round(
            sourceRuns.reduce((acc, r) => acc + (r.durationMs ?? 0), 0) / total
          )
        : null;

    return {
      source: h.source,
      status: h.status,
      lastSuccessAt: h.lastSuccessAt,
      lastAttemptAt: h.lastAttemptAt,
      lastLatencyMs: h.lastLatencyMs,
      avgLatencyMs,
      uptimePct: total > 0 ? Number(((okCount / total) * 100).toFixed(2)) : null,
      sampleSize: total,
      lastError: h.lastError,
    };
  });
}

export async function listConfiguredSources() {
  return db.select().from(dataSources).where(eq(dataSources.isConfigured, true));
}
