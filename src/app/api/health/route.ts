import { sql } from "drizzle-orm";
import { db } from "@/db";
import { apiSuccess } from "@/server/api/envelope";
import { getRedis } from "@/server/cache/redis";
import { getAllSourceHealth } from "@/server/repositories/sources";

export async function GET() {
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

  return apiSuccess(
    {
      database: dbOk ? "ok" : "unavailable",
      redis: redisOk ? "ok" : "unavailable",
      sources,
    },
    {
      source: "internal",
      fetchedAt: new Date().toISOString(),
      freshness: dbOk ? "recent" : "unavailable",
    },
    dbOk ? 200 : 503
  );
}
