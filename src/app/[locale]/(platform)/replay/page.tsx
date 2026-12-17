import { getAnalyticsDatasetSafe } from "@/server/services/analytics";
import { ReplayView } from "@/components/replay/replay-view";

export const dynamic = "force-dynamic";

export default async function ReplayPage() {
  const { events } = await getAnalyticsDatasetSafe();
  const mapped = events.map((e) => ({
    id: e.id,
    eventType: e.eventType,
    title: `${e.eventType} #${e.id}`,
    occurredAt: e.occurredAt,
    lat: e.lat,
    lon: e.lon,
  }));
  return <ReplayView initialEvents={mapped} />;
}
