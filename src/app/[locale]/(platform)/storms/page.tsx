import { getHazardsWithTracksSafe } from "@/server/services/hazards";
import { HazardModuleView } from "@/components/hazards/hazard-module-view";

export const dynamic = "force-dynamic";

export default async function StormsPage() {
  const items = await getHazardsWithTracksSafe("storm");
  return <HazardModuleView mode="storm" initialItems={items} />;
}
