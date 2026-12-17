"use client";

import { useMemo } from "react";
import { useLocale } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import { distance, point } from "@turf/turf";
import {
  MapPin,
  Thermometer,
  Wind,
  Droplets,
  Gauge,
  X,
  Users,
  Activity,
  CloudRain,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/feedback/states";
import { Link } from "@/i18n/navigation";
import { degToCompass, describeWmoCode } from "@/lib/weather/wmo-codes";
import type { GeoEventSummary } from "./event-detail-panel";

export interface CitySummary {
  name: string;
  country: string | null;
  region: string | null;
  lat: number;
  lon: number;
  popMax: number | null;
}

interface WeatherDailyDto {
  date: string;
  weatherCode: number;
  tempMaxC: number;
  tempMinC: number;
  precipMm: number | null;
}

interface WeatherSnapshotDto {
  timezone: string;
  observedAt: string;
  temperatureC: number;
  apparentTempC: number | null;
  humidityPct: number | null;
  precipitationMm: number | null;
  pressureHpa: number | null;
  windSpeedKmh: number;
  windDirectionDeg: number | null;
  weatherCode: number;
  daily?: WeatherDailyDto[];
}

export function CityDetailPanel({
  city,
  events,
  backCountryName,
  onBackToCountry,
  onClose,
  onSelectEvent,
}: {
  city: CitySummary | null;
  events: GeoEventSummary[];
  backCountryName?: string | null;
  onBackToCountry?: () => void;
  onClose: () => void;
  onSelectEvent?: (ev: GeoEventSummary) => void;
}) {
  const locale = useLocale();

  const { data: weather, isLoading, isError } = useQuery<{
    data: WeatherSnapshotDto;
    meta: { freshness: string };
  }>({
    queryKey: ["city-weather", city?.lat, city?.lon],
    enabled: Boolean(city),
    retry: 2,
    queryFn: async () => {
      const res = await fetch(
        `/api/weather?lat=${city!.lat}&lon=${city!.lon}`
      );
      if (!res.ok) throw new Error("Weather fetch failed");
      return (await res.json()) as {
        data: WeatherSnapshotDto;
        meta: { freshness: string };
      };
    },
  });

  const nearbyEvents = useMemo(() => {
    if (!city) return [];
    const origin = point([city.lon, city.lat]);
    return events
      .map((ev) => ({
        ev,
        distKm: distance(origin, point([ev.lon, ev.lat]), {
          units: "kilometers",
        }),
      }))
      .filter((item) => item.distKm <= 500)
      .sort((a, b) => a.distKm - b.distKm)
      .slice(0, 5);
  }, [city, events]);

  if (!city) return null;

  const snap = weather?.data;
  const today = snap?.daily?.[0];
  const nextDays = snap?.daily?.slice(1, 4) ?? [];

  return (
    <aside
      aria-label="City details"
      className="w-full lg:w-[350px] shrink-0 rounded-[10px] border border-[#233443] bg-[#0C1520] p-4 space-y-4"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <Badge tone="weather">
            <MapPin className="h-3 w-3" />
            City
          </Badge>
          {backCountryName && onBackToCountry ? (
            <button
              type="button"
              onClick={onBackToCountry}
              className="text-xs text-[#00D4E8] hover:underline cursor-pointer"
            >
              ← {backCountryName}
            </button>
          ) : null}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close city panel"
          className="rounded-[6px] p-1 text-[#8C9EAF] hover:bg-[#121F2C] hover:text-[#E7EEF5] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div>
        <h2 className="text-lg font-semibold text-[#E7EEF5]">{city.name}</h2>
        <p className="text-xs text-[#8C9EAF]">
          {[city.region, city.country].filter(Boolean).join(", ") || "—"}
        </p>
      </div>

      {/* Coordinates & Population (Natural Earth) */}
      <dl className="grid grid-cols-2 gap-3 rounded-[8px] border border-[#233443] bg-[#121F2C]/50 p-3 text-xs">
        <div>
          <dt className="text-[#8C9EAF]">Coordinates</dt>
          <dd className="mt-0.5 font-mono text-[#E7EEF5]">
            {city.lat.toFixed(2)}, {city.lon.toFixed(2)}
          </dd>
        </div>
        <div>
          <dt className="flex items-center gap-1 text-[#8C9EAF]">
            <Users className="h-3 w-3" />
            Pop. (NE)
          </dt>
          <dd className="mt-0.5 font-mono text-[#E7EEF5]">
            {city.popMax ? city.popMax.toLocaleString() : "—"}
          </dd>
        </div>
      </dl>

      {/* IPMA-grade Live Weather (Open-Meteo) */}
      <div className="rounded-[8px] border border-[#233443] bg-[#121F2C]/40 p-3 space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-[#E7EEF5]">Meteorologia / Weather</span>
          <span className="font-mono text-[10px] text-[#8C9EAF]">
            Open-Meteo {weather?.meta?.freshness ? `· ${weather.meta.freshness}` : ""}
          </span>
        </div>

        {isLoading ? (
          <Skeleton className="h-24 w-full" />
        ) : isError || !snap ? (
          <p className="text-xs text-[#8C9EAF]">
            Weather data temporarily unavailable.
          </p>
        ) : (
          <>
            <div className="flex items-baseline justify-between border-b border-[#233443]/70 pb-2.5">
              <div>
                <div className="flex items-center gap-1.5 font-mono text-2xl font-semibold text-[#22D3EE]">
                  <Thermometer className="h-5 w-5" />
                  {snap.temperatureC.toFixed(1)}°C
                </div>
                <div className="mt-0.5 text-xs text-[#E7EEF5]">
                  {describeWmoCode(snap.weatherCode, locale)}
                </div>
              </div>
              <div className="text-right font-mono text-[11px] text-[#8C9EAF]">
                {today ? (
                  <div>
                    <span className="text-[#FF8A24]">{Math.round(today.tempMaxC)}°</span>
                    {" / "}
                    <span className="text-[#299BFF]">{Math.round(today.tempMinC)}°</span>
                  </div>
                ) : null}
                {snap.apparentTempC !== null ? (
                  <div>Feels {snap.apparentTempC.toFixed(1)}°C</div>
                ) : null}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex items-center gap-2">
                <Wind className="h-3.5 w-3.5 text-[#299BFF]" />
                <span className="font-mono text-[#E7EEF5]">
                  {snap.windSpeedKmh.toFixed(1)} km/h {degToCompass(snap.windDirectionDeg)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Droplets className="h-3.5 w-3.5 text-[#00D4E8]" />
                <span className="font-mono text-[#E7EEF5]">
                  {snap.humidityPct !== null ? `${snap.humidityPct}%` : "—"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <CloudRain className="h-3.5 w-3.5 text-[#22D3EE]" />
                <span className="font-mono text-[#E7EEF5]">
                  {snap.precipitationMm !== null ? `${snap.precipitationMm.toFixed(1)} mm` : "0.0 mm"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Gauge className="h-3.5 w-3.5 text-[#8C9EAF]" />
                <span className="font-mono text-[#E7EEF5]">
                  {snap.pressureHpa !== null ? `${Math.round(snap.pressureHpa)} hPa` : "—"}
                </span>
              </div>
            </div>

            {nextDays.length > 0 ? (
              <div className="grid grid-cols-3 gap-1.5 border-t border-[#233443]/70 pt-2.5 text-center">
                {nextDays.map((d) => (
                  <div
                    key={d.date}
                    className="rounded-[6px] bg-[#060B12]/70 px-1.5 py-1.5 font-mono text-[10px]"
                  >
                    <div className="text-[#8C9EAF]">{d.date.slice(5)}</div>
                    <div className="mt-0.5 text-[#E7EEF5]">
                      <span className="text-[#FF8A24]">{Math.round(d.tempMaxC)}°</span>
                      {" / "}
                      <span className="text-[#299BFF]">{Math.round(d.tempMinC)}°</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : null}
          </>
        )}
      </div>

      {/* Nearby Events within 500 km */}
      <div className="space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#E7EEF5]">
          <Activity className="h-3.5 w-3.5 text-[#FF5252]" />
          Nearby Events (≤ 500 km)
        </div>
        {nearbyEvents.length === 0 ? (
          <p className="text-xs text-[#8C9EAF]">
            No active events within 500 km.
          </p>
        ) : (
          <ul className="space-y-1.5">
            {nearbyEvents.map(({ ev, distKm }) => (
              <li key={ev.id}>
                <button
                  type="button"
                  onClick={() => onSelectEvent?.(ev)}
                  className="flex w-full items-center justify-between gap-2 rounded-[6px] border border-[#233443] bg-[#121F2C]/50 px-2.5 py-1.5 text-left text-xs hover:border-[#00D4E8]/60 cursor-pointer"
                >
                  <span className="truncate text-[#E7EEF5]">{ev.title}</span>
                  <span className="shrink-0 font-mono text-[11px] text-[#8C9EAF]">
                    {Math.round(distKm)} km
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Link
          href={`/map?lat=${city.lat.toFixed(4)}&lon=${city.lon.toFixed(4)}&zoom=11`}
          className="inline-flex h-9 items-center justify-center rounded-[8px] border border-[#233443] bg-[#121F2C] px-3 text-xs font-medium text-[#E7EEF5] hover:border-[#00D4E8]/60"
        >
          Street Map (2D)
        </Link>
        <Link
          href={`/weather?lat=${city.lat}&lon=${city.lon}&name=${encodeURIComponent(city.name)}`}
          className="inline-flex h-9 items-center justify-center rounded-[8px] bg-[#00D4E8] px-3 text-xs font-medium text-[#060B12] hover:bg-[#22D3EE]"
        >
          Weather Forecast
        </Link>
      </div>
    </aside>
  );
}
