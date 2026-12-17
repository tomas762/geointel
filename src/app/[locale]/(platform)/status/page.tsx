import { sql } from "drizzle-orm";
import { HeartPulse } from "lucide-react";
import { db } from "@/db";
import { getRedis } from "@/server/cache/redis";
import { getAllSourceHealth } from "@/server/repositories/sources";
import { formatUptimeOrEmpty } from "@/lib/storage/settings";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export default async function StatusPage() {
  let dbOk = false;
  let redisOk = false;
  let sources: Awaited<ReturnType<typeof getAllSourceHealth>> = [];

  try {
    await db.execute(sql`SELECT 1`);
    dbOk = true;
    sources = await getAllSourceHealth();
  } catch {
    dbOk = false;
  }

  try {
    const redis = getRedis();
    if (redis) {
      await redis.ping();
      redisOk = true;
    }
  } catch {
    redisOk = false;
  }

  return (
    <div className="space-y-5 max-w-4xl">
      <div>
        <h1 className="flex items-center gap-2 text-xl font-semibold text-[#E7EEF5]">
          <HeartPulse className="h-5 w-5 text-[#00D4E8]" />
          System Status
        </h1>
        <p className="text-xs text-[#8C9EAF]">
          Live infrastructure checks and measured provider health from ingestion_runs.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-[10px] border border-[#233443] bg-[#0C1520] p-4 flex items-center justify-between">
          <span className="text-sm font-medium">PostgreSQL + PostGIS</span>
          <Badge tone={dbOk ? "success" : "neutral"}>
            {dbOk ? "Operational" : "Offline (Direct fallback active)"}
          </Badge>
        </div>
        <div className="rounded-[10px] border border-[#233443] bg-[#0C1520] p-4 flex items-center justify-between">
          <span className="text-sm font-medium">Redis Cache &amp; Rate Limiter</span>
          <Badge tone={redisOk ? "success" : "neutral"}>
            {redisOk ? "Operational" : "Offline (Bypassed)"}
          </Badge>
        </div>
      </div>

      <section className="rounded-[10px] border border-[#233443] bg-[#0C1520] p-4 space-y-3">
        <h2 className="text-sm font-semibold text-[#E7EEF5]">
          Provider Ingestion Metrics
        </h2>
        {sources.length === 0 ? (
          <p className="font-mono text-xs text-[#8C9EAF]">
            No measurements recorded in source_health yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-[#233443] text-[#8C9EAF]">
                  <th className="py-2 pr-4">Provider</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 pr-4">Calculated Uptime</th>
                  <th className="py-2 pr-4">Avg Latency</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#233443]/60">
                {sources.map((s) => (
                  <tr key={s.source}>
                    <td className="py-2.5 pr-4 uppercase text-[#E7EEF5]">
                      {s.source}
                    </td>
                    <td className="py-2.5 pr-4">{s.status}</td>
                    <td className="py-2.5 pr-4">
                      {formatUptimeOrEmpty(s.uptimePct)}
                    </td>
                    <td className="py-2.5 pr-4">
                      {s.avgLatencyMs !== null ? `${s.avgLatencyMs} ms` : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
