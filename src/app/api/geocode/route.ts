import { NextRequest } from "next/server";
import { z } from "zod";
import { apiError, apiSuccess } from "@/server/api/envelope";
import {
  checkRateLimit,
  getCachedJson,
  setCachedJson,
} from "@/server/cache/redis";
import { searchOpenMeteoLocations } from "@/server/providers/openmeteo";

const querySchema = z.object({
  q: z.string().trim().min(2).max(80),
});

export async function GET(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const rl = await checkRateLimit(ip, 40, 60);
  if (!rl.allowed) {
    return apiError("Rate limit exceeded", 429);
  }

  const parsed = querySchema.safeParse({
    q: req.nextUrl.searchParams.get("q") ?? "",
  });
  if (!parsed.success) {
    return apiError("Query must be 2-80 characters", 400);
  }

  const cacheKey = `geocode:${parsed.data.q.toLowerCase()}`;
  const cached = await getCachedJson<unknown>(cacheKey);
  if (cached) {
    return apiSuccess(cached, {
      source: "openmeteo",
      fetchedAt: new Date().toISOString(),
      freshness: "cached",
    });
  }

  try {
    const res = await searchOpenMeteoLocations(parsed.data.q, 5);
    await setCachedJson(cacheKey, res.results, 3600);
    return apiSuccess(res.results, {
      source: "openmeteo",
      fetchedAt: new Date().toISOString(),
      freshness: "recent",
    });
  } catch {
    return apiError("Geocoding provider unavailable", 502, "openmeteo");
  }
}
