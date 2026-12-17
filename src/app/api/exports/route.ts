import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { apiError } from "@/server/api/envelope";
import { getLiveFallbackSnapshot } from "@/server/services/live-fallback";
import {
  toCsv,
  toGeoJson,
  type ExportableEvent,
} from "@/lib/exports/serializers";

const querySchema = z.object({
  format: z.enum(["csv", "json", "geojson"]).default("json"),
  type: z.string().optional(),
  source: z.string().optional(),
  q: z.string().max(120).optional(),
});

export async function GET(req: NextRequest) {
  const parsed = querySchema.safeParse(
    Object.fromEntries(req.nextUrl.searchParams.entries())
  );
  if (!parsed.success) {
    return apiError("Invalid export parameters", 400);
  }

  const snap = await getLiveFallbackSnapshot();
  const qLower = parsed.data.q?.trim().toLowerCase() ?? "";

  const filtered: ExportableEvent[] = snap.dashboardRows
    .filter((r) => {
      if (parsed.data.type && parsed.data.type !== "all" && r.eventType !== parsed.data.type)
        return false;
      if (parsed.data.source && parsed.data.source !== "all" && r.source !== parsed.data.source)
        return false;
      if (qLower && !r.title.toLowerCase().includes(qLower)) return false;
      return true;
    })
    .map((r) => ({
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

  if (parsed.data.format === "csv") {
    const csv = toCsv(filtered);
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="geointel-events.csv"',
      },
    });
  }

  if (parsed.data.format === "geojson") {
    const geo = JSON.stringify(toGeoJson(filtered), null, 2);
    return new NextResponse(geo, {
      status: 200,
      headers: {
        "Content-Type": "application/geo+json; charset=utf-8",
        "Content-Disposition": 'attachment; filename="geointel-events.geojson"',
      },
    });
  }

  const json = JSON.stringify(filtered, null, 2);
  return new NextResponse(json, {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": 'attachment; filename="geointel-events.json"',
    },
  });
}
