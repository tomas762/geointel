import { getWildfiresSafe } from "@/server/services/wildfires";
import { WildfiresView } from "@/components/wildfires/wildfires-view";

export const dynamic = "force-dynamic";

export default async function WildfiresPage() {
  const { events, detections, firmsConfigured } = await getWildfiresSafe();
  return (
    <WildfiresView
      initialEvents={events}
      initialDetections={detections}
      firmsConfigured={firmsConfigured}
    />
  );
}
