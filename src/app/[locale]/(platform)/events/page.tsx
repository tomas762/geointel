import { Suspense } from "react";
import { queryEventsSafe } from "@/server/repositories/events";
import { EventsExplorerView } from "@/components/events/events-explorer-view";
import { Skeleton } from "@/components/feedback/states";

export const dynamic = "force-dynamic";

export default async function EventsPage() {
  const { items, total } = await queryEventsSafe({ page: 1, pageSize: 25 });

  const mapped = items.map((r) => ({
    id: r.id,
    source: r.source,
    externalId: r.externalId,
    eventType: r.eventType,
    title: r.title,
    status: r.status,
    occurredAt: r.occurredAt.toISOString(),
    lat: r.lat,
    lon: r.lon,
    sourceUrl: r.sourceUrl,
    mag: r.earthquake?.mag ?? null,
    depthKm: r.earthquake?.depthKm ?? null,
  }));

  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <EventsExplorerView initialItems={mapped} initialTotal={total} />
    </Suspense>
  );
}
