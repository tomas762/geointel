import { getDashboardData } from "@/server/services/dashboard";
import { DashboardView } from "@/components/dashboard/dashboard-view";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const initialData = await getDashboardData(24);
  return <DashboardView initialData={initialData} />;
}
