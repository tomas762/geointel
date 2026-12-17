import { NextRequest } from "next/server";
import { z } from "zod";
import { apiError, apiSuccess } from "@/server/api/envelope";
import { checkRateLimit } from "@/server/cache/redis";
import { queryEvents } from "@/server/repositories/events";

const eventsQuerySchema = z.object({
  type: z
    .enum(["earthquake", "wildfire", "volcano", "storm", "other"])
    .optional(),
  source: z.enum(["usgs", "eonet", "firms", "noaa"]).optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
  q: z.string().max(120).optional(),
  minMag: z.coerce.number().min(0).max(10).optional(),
  sort: z.enum(["occurred_desc", "occurred_asc", "mag_desc"]).default("occurred_desc"),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(50),
});

export async function GET(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const rl = await checkRateLimit(ip, 120, 60);
  if (!rl.allowed) {
    return apiError("Rate limit exceeded", 429);
  }

  const rawParams = Object.fromEntries(req.nextUrl.searchParams.entries());
  const parsed = eventsQuerySchema.safeParse(rawParams);
  if (!parsed.success) {
    return apiError("Invalid query parameters", 400);
  }

  try {
    const result = await queryEvents(parsed.data);
    return apiSuccess(result.items, {
      source: parsed.data.source ?? "mixed",
      fetchedAt: new Date().toISOString(),
      freshness: "recent",
      page: parsed.data.page,
      pageSize: parsed.data.pageSize,
      total: result.total,
    });
  } catch {
    return apiError("Failed to query events", 500);
  }
}
