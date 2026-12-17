import { getHazardsWithTracksSafe } from "@/server/services/hazards";
import { HazardModuleView } from "@/components/hazards/hazard-module-view";

export const dynamic = "force-dynamic";

export default async function VolcanoesPage() {
  const items = await getHazardsWithTracksSafe("volcano");
  return <HazardModuleView mode="volcano" initialItems={items} />;
}
