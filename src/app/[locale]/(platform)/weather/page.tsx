import { Suspense } from "react";
import { WeatherView } from "@/components/weather/weather-view";
import { Skeleton } from "@/components/feedback/states";

export const dynamic = "force-dynamic";

export default function WeatherPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <WeatherView />
    </Suspense>
  );
}
