import { getAnalyticsDatasetSafe } from "@/server/services/analytics";
import { AnalyticsSuiteView } from "@/components/analytics/analytics-suite-view";

export const dynamic = "force-dynamic";

export default async function AnalyticsTrendsPage() {
  const { events, coverage } = await getAnalyticsDatasetSafe();
  return <AnalyticsSuiteView tab="trends" events={events} coverage={coverage} />;
}
