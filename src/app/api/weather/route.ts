import { NextRequest } from "next/server";
import { z } from "zod";
import { apiError, apiSuccess } from "@/server/api/envelope";
import {
  checkRateLimit,
  getCachedJson,
  setCachedJson,
} from "@/server/cache/redis";
import { fetchOpenMeteoForecast } from "@/server/providers/openmeteo";
import { normalizeOpenMeteoForecast } from "@/server/normalizers/openmeteo";

const querySchema = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lon: z.coerce.number().min(-180).max(180),
});

export async function GET(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const rl = await checkRateLimit(ip, 60, 60);
  if (!rl.allowed) {
    return apiError("Rate limit exceeded", 429);
  }

  const parsed = querySchema.safeParse({
    lat: req.nextUrl.searchParams.get("lat"),
    lon: req.nextUrl.searchParams.get("lon"),
  });
  if (!parsed.success) {
    return apiError("Invalid lat/lon coordinates", 400);
  }

  const { lat, lon } = parsed.data;
  const cacheKey = `weather:${lat.toFixed(2)}:${lon.toFixed(2)}`;
  const cached = await getCachedJson<unknown>(cacheKey);
  if (cached) {
    return apiSuccess(cached, {
      source: "openmeteo",
      fetchedAt: new Date().toISOString(),
      freshness: "cached",
    });
  }

  try {
    const forecast = await fetchOpenMeteoForecast(lat, lon);
    const snapshot = normalizeOpenMeteoForecast(forecast);
    await setCachedJson(cacheKey, snapshot, 900); // 15 min TTL
    return apiSuccess(snapshot, {
      source: "openmeteo",
      fetchedAt: new Date().toISOString(),
      freshness: "recent",
    });
  } catch {
    return apiError("Weather provider unavailable", 502, "openmeteo");
  }
}
