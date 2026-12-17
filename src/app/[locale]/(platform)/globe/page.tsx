import { getDashboardData } from "@/server/services/dashboard";
import { GlobeView } from "@/components/globe/globe-view";

export const dynamic = "force-dynamic";

export default async function GlobePage() {
  const { stats } = await getDashboardData(24 * 7);
  const fetchedAt = new Date().toISOString();
  const initialEvents = stats.mapPoints.map((p) => ({
    id: p.id,
    source: "indexed",
    externalId: String(p.id),
    eventType: p.eventType,
    title: p.title,
    occurredAt: fetchedAt,
    lat: p.lat,
    lon: p.lon,
    mag: p.mag,
  }));

  return <GlobeView initialEvents={initialEvents} initialFetchedAt={fetchedAt} />;
}
