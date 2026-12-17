import { Suspense } from "react";
import { getDashboardData } from "@/server/services/dashboard";
import { MapView } from "@/components/map/map-view";
import { Skeleton } from "@/components/feedback/states";

export const dynamic = "force-dynamic";

export default async function MapPage() {
  const { stats } = await getDashboardData(24 * 7);
  const initialEvents = stats.mapPoints.map((p) => ({
    id: p.id,
    source: "indexed",
    externalId: String(p.id),
    eventType: p.eventType,
    title: p.title,
    occurredAt: new Date().toISOString(),
    lat: p.lat,
    lon: p.lon,
    mag: p.mag,
  }));

  return (
    <Suspense fallback={<Skeleton className="h-[540px] w-full" />}>
      <MapView initialEvents={initialEvents} />
    </Suspense>
  );
}
