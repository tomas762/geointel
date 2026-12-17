import { getAnalyticsDatasetSafe } from "@/server/services/analytics";
import { AnalyticsSuiteView } from "@/components/analytics/analytics-suite-view";

export const dynamic = "force-dynamic";

export default async function AnalyticsRegionsPage() {
  const { events, coverage } = await getAnalyticsDatasetSafe();
  return <AnalyticsSuiteView tab="regions" events={events} coverage={coverage} />;
}
