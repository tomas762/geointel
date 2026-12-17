import { NextRequest } from "next/server";
import { apiSuccess } from "@/server/api/envelope";
import { getLiveFallbackSnapshot } from "@/server/services/live-fallback";

export async function GET(req: NextRequest) {
  const forceRefresh = req.nextUrl.searchParams.get("refresh") === "1";
  const snap = await getLiveFallbackSnapshot(forceRefresh);

  const events = snap.dashboardRows.map((r) => ({
    id: r.id,
    source: r.source,
    externalId: r.externalId,
    eventType: r.eventType,
    title: r.title,
    occurredAt: r.occurredAt,
    lat: r.lat,
    lon: r.lon,
    mag: r.mag,
  }));

  return apiSuccess(
    {
      events,
      fetchedAt: new Date(snap.fetchedAt).toISOString(),
    },
    {
      source: "usgs+eonet+noaa",
      fetchedAt: new Date(snap.fetchedAt).toISOString(),
      freshness: forceRefresh ? "recent" : "cached",
      total: events.length,
    }
  );
}
