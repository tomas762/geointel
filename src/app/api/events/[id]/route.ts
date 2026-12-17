import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/server/api/envelope";
import { getEventById } from "@/server/repositories/events";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return apiError("Invalid event ID", 400);
  }

  try {
    const event = await getEventById(numericId);
    if (!event) {
      return apiError("Event not found", 404);
    }

    return apiSuccess(event, {
      source: event.source,
      fetchedAt: event.fetchedAt.toISOString(),
      freshness: "recent",
    });
  } catch {
    return apiError("Failed to load event", 500);
  }
}
