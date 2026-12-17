import { NextRequest } from "next/server";
import {
  apiError,
  apiSuccess,
  verifyBearerSecret,
} from "@/server/api/envelope";
import { runAllProviders } from "@/server/ingestion/runner";

export async function POST(req: NextRequest) {
  const authorized = verifyBearerSecret(
    req.headers.get("authorization"),
    process.env.INGEST_SECRET
  );

  if (!authorized) {
    return apiError("Unauthorized", 401);
  }

  const results = await runAllProviders();
  return apiSuccess(results, {
    source: "mixed",
    fetchedAt: new Date().toISOString(),
    freshness: "recent",
  });
}
