import { getEarthquakesSafe } from "@/server/services/earthquakes";
import { EarthquakesView } from "@/components/earthquakes/earthquakes-view";

export const dynamic = "force-dynamic";

export default async function EarthquakesPage() {
  const { items } = await getEarthquakesSafe(200);
  return <EarthquakesView initialItems={items} />;
}
