import { getAnalyticsDatasetSafe } from "@/server/services/analytics";
import { CompareView } from "@/components/compare/compare-view";

export const dynamic = "force-dynamic";

export default async function ComparePage() {
  const { events } = await getAnalyticsDatasetSafe();
  return <CompareView events={events} />;
}
