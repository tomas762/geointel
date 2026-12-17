import { NextRequest } from "next/server";
import { z } from "zod";
import { apiError, apiSuccess } from "@/server/api/envelope";
import { getDashboardData } from "@/server/services/dashboard";

const windowMap: Record<string, number> = {
  "24h": 24,
  "7d": 24 * 7,
  "30d": 24 * 30,
  "90d": 24 * 90,
};

const querySchema = z.object({
  window: z.enum(["24h", "7d", "30d", "90d"]).default("24h"),
});

export async function GET(req: NextRequest) {
  const parsed = querySchema.safeParse(
    Object.fromEntries(req.nextUrl.searchParams.entries())
  );
  if (!parsed.success) {
    return apiError("Invalid window parameter", 400);
  }

  const hours = windowMap[parsed.data.window] ?? 24;
  const result = await getDashboardData(hours);

  return apiSuccess(result, {
    source: "mixed",
    fetchedAt: new Date().toISOString(),
    freshness: result.dbAvailable ? "recent" : "unavailable",
  });
}
