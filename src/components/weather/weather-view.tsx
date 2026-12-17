"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import {
  Cloud,
  Droplets,
  Gauge,
  MapPin,
  Search,
  Thermometer,
  Wind,
} from "lucide-react";
import type * as echarts from "echarts";
import { usePathname, useRouter } from "@/i18n/navigation";
import { KpiCard } from "@/components/data/kpi-card";
import { ChartContainer } from "@/components/data/chart-container";
import { EChartsBox } from "@/components/charts/echarts-box";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ErrorState, Skeleton } from "@/components/feedback/states";
import { degToCompass, describeWmoCode } from "@/lib/weather/wmo-codes";
import {
  convertTemp,
  formatTemp,
  formatWind,
  type TempUnit,
  type WindUnit,
} from "@/lib/weather/units";

interface WeatherApiResponse {
  data: {
    lat: number;
    lon: number;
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
    hourly: Array<{ time: string; tempC: number; precipMm: number }>;
    daily: Array<{
      date: string;
      weatherCode: number;
      tempMaxC: number;
      tempMinC: number;
      precipMm: number | null;
    }>;
  };
  meta: {
    source: string;
    fetchedAt: string;
    freshness: string;
  };
}

interface GeocodeCandidate {
  id: number;
  name: string;
  country?: string;
  latitude: number;
  longitude: number;
}

export function WeatherView() {
  const tNav = useTranslations("nav");
  const locale = useLocale();
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const lat = Number(searchParams.get("lat") ?? "38.7223");
  const lon = Number(searchParams.get("lon") ?? "-9.1393");
  const cityName = searchParams.get("name") ?? "Lisbon";

  const [tempUnit, setTempUnit] = useState<TempUnit>("C");
  const [windUnit, setWindUnit] = useState<WindUnit>("kmh");
  const [searchQuery, setSearchQuery] = useState("");
  const [candidates, setCandidates] = useState<GeocodeCandidate[]>([]);

  const { data, isLoading, isError, refetch } = useQuery<WeatherApiResponse>({
    queryKey: ["weather-page", lat, lon],
    queryFn: async () => {
      const res = await fetch(`/api/weather?lat=${lat}&lon=${lon}`);
      if (!res.ok) throw new Error("Weather unavailable");
      return (await res.json()) as WeatherApiResponse;
    },
  });

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (searchQuery.trim().length < 2) return;
    try {
      const res = await fetch(
        `/api/geocode?q=${encodeURIComponent(searchQuery.trim())}`
      );
      const json = (await res.json()) as { data?: GeocodeCandidate[] };
      setCandidates(json.data ?? []);
    } catch {
      setCandidates([]);
    }
  }

  function selectLocation(c: GeocodeCandidate) {
    setCandidates([]);
    setSearchQuery("");
    const next = new URLSearchParams();
    next.set("lat", c.latitude.toFixed(4));
    next.set("lon", c.longitude.toFixed(4));
    next.set("name", c.country ? `${c.name}, ${c.country}` : c.name);
    router.replace(`${pathname}?${next.toString()}`);
  }

  const snap = data?.data;

  const hourlyOption = useMemo<echarts.EChartsCoreOption>(() => {
    const hourly = snap?.hourly ?? [];
    return {
      backgroundColor: "transparent",
      tooltip: { trigger: "axis" },
      grid: { left: 40, right: 36, top: 16, bottom: 26 },
      xAxis: {
        type: "category",
        data: hourly.map((h) => h.time.slice(11, 16)),
        axisLine: { lineStyle: { color: "#233443" } },
        axisLabel: { color: "#8C9EAF", fontSize: 10 },
      },
      yAxis: [
        {
          type: "value",
          name: `°${tempUnit}`,
          nameTextStyle: { color: "#8C9EAF", fontSize: 10 },
          splitLine: { lineStyle: { color: "#233443", type: "dashed" } },
          axisLabel: { color: "#8C9EAF", fontSize: 10 },
        },
        {
          type: "value",
          name: "mm",
          nameTextStyle: { color: "#8C9EAF", fontSize: 10 },
          splitLine: { show: false },
          axisLabel: { color: "#8C9EAF", fontSize: 10 },
        },
      ],
      series: [
        {
          name: "Temperature",
          type: "line",
          smooth: true,
          data: hourly.map((h) =>
            Number(convertTemp(h.tempC, tempUnit).toFixed(1))
          ),
          lineStyle: { color: "#22D3EE", width: 2 },
          itemStyle: { color: "#22D3EE" },
        },
        {
          name: "Precipitation",
          type: "bar",
          yAxisIndex: 1,
          data: hourly.map((h) => h.precipMm),
          itemStyle: { color: "#299BFF", opacity: 0.6 },
        },
      ],
    };
  }, [snap?.hourly, tempUnit]);

  const pinX = ((lon + 180) / 360) * 360;
  const pinY = ((90 - lat) / 180) * 180;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-semibold text-[#E7EEF5]">
              {tNav("weather")} — {cityName}
            </h1>
            {data?.meta?.freshness ? (
              <Badge tone="weather">
                Open-Meteo · {data.meta.freshness}
              </Badge>
            ) : null}
          </div>
          <p className="font-mono text-xs text-[#8C9EAF]">
            {lat.toFixed(3)}, {lon.toFixed(3)}
            {snap?.timezone ? ` · ${snap.timezone}` : ""}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Measurement units"
            className="inline-flex rounded-[8px] border border-[#233443] bg-[#0C1520] p-0.5 text-xs"
          >
            <button
              type="button"
              onClick={() => {
                setTempUnit("C");
                setWindUnit("kmh");
              }}
              className={`rounded-[6px] px-2.5 py-1 font-mono cursor-pointer ${
                tempUnit === "C"
                  ? "bg-[#121F2C] text-[#00D4E8]"
                  : "text-[#8C9EAF]"
              }`}
            >
              °C / km/h
            </button>
            <button
              type="button"
              onClick={() => {
                setTempUnit("F");
                setWindUnit("mph");
              }}
              className={`rounded-[6px] px-2.5 py-1 font-mono cursor-pointer ${
                tempUnit === "F"
                  ? "bg-[#121F2C] text-[#00D4E8]"
                  : "text-[#8C9EAF]"
              }`}
            >
              °F / mph
            </button>
          </div>

          <form onSubmit={handleSearch} className="relative flex items-center gap-2">
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search city..."
              aria-label="Search city for weather"
              className="w-52"
            />
            <Button type="submit" size="sm" variant="secondary" aria-label="Search">
              <Search className="h-3.5 w-3.5" />
            </Button>

            {candidates.length > 0 ? (
              <ul className="absolute right-0 top-10 z-20 w-64 rounded-[8px] border border-[#233443] bg-[#0C1520] p-1 shadow-xl">
                {candidates.map((c) => (
                  <li key={c.id}>
                    <button
                      type="button"
                      onClick={() => selectLocation(c)}
                      className="flex w-full items-center justify-between rounded-[6px] px-2.5 py-1.5 text-left text-xs text-[#E7EEF5] hover:bg-[#121F2C] cursor-pointer"
                    >
                      <span>{c.name}</span>
                      <span className="text-[#8C9EAF]">{c.country ?? ""}</span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </form>
        </div>
      </div>

      {isLoading ? (
        <Skeleton className="h-64 w-full" />
      ) : isError || !snap ? (
        <ErrorState providerName="Open-Meteo" onRetry={() => void refetch()} />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <KpiCard
              label={describeWmoCode(snap.weatherCode, locale)}
              value={formatTemp(snap.temperatureC, tempUnit)}
              delta={
                snap.apparentTempC !== null
                  ? `Feels ${formatTemp(snap.apparentTempC, tempUnit)}`
                  : undefined
              }
              icon={<Thermometer className="h-4 w-4" />}
              accentColor="#22D3EE"
            />
            <KpiCard
              label="Wind"
              value={`${formatWind(snap.windSpeedKmh, windUnit)} ${degToCompass(
                snap.windDirectionDeg
              )}`}
              icon={<Wind className="h-4 w-4" />}
              accentColor="#299BFF"
            />
            <KpiCard
              label="Humidity / Precip"
              value={snap.humidityPct !== null ? `${snap.humidityPct}%` : "—"}
              delta={`${(snap.precipitationMm ?? 0).toFixed(1)} mm`}
              icon={<Droplets className="h-4 w-4" />}
              accentColor="#00D4E8"
            />
            <KpiCard
              label="Surface Pressure"
              value={
                snap.pressureHpa !== null
                  ? `${Math.round(snap.pressureHpa)} hPa`
                  : "—"
              }
              icon={<Gauge className="h-4 w-4" />}
              accentColor="#8C9EAF"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
            <div className="xl:col-span-8">
              <ChartContainer
                title="24-Hour Temperature & Precipitation"
                coverageNote="Source: Open-Meteo Forecast API (15-min Redis cache per location)"
              >
                <EChartsBox option={hourlyOption} className="h-60 w-full" />
              </ChartContainer>
            </div>

            <div className="xl:col-span-4">
              <ChartContainer title="Location Coordinates">
                <div className="relative rounded-[8px] border border-[#233443] bg-[#060B12] p-2">
                  <svg viewBox="0 0 360 180" className="h-48 w-full">
                    <line x1="0" y1="90" x2="360" y2="90" stroke="#121F2C" />
                    <line x1="180" y1="0" x2="180" y2="180" stroke="#121F2C" />
                    <circle cx={pinX} cy={pinY} r="10" fill="#22D3EE" fillOpacity="0.2" />
                    <circle cx={pinX} cy={pinY} r="4" fill="#22D3EE" />
                  </svg>
                  <div className="mt-2 flex items-center justify-between text-xs text-[#8C9EAF]">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#22D3EE]" />
                      {cityName}
                    </span>
                    <span className="font-mono">
                      {lat.toFixed(2)}, {lon.toFixed(2)}
                    </span>
                  </div>
                </div>
              </ChartContainer>
            </div>
          </div>

          <section className="space-y-2.5">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-[#E7EEF5]">
              <Cloud className="h-4 w-4 text-[#22D3EE]" />
              7-Day Forecast
            </h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
              {snap.daily.map((d) => (
                <div
                  key={d.date}
                  className="rounded-[10px] border border-[#233443] bg-[#0C1520] p-3 text-xs"
                >
                  <div className="font-mono text-[#8C9EAF]">{d.date}</div>
                  <div className="mt-1.5 text-[#E7EEF5]">
                    {describeWmoCode(d.weatherCode, locale)}
                  </div>
                  <div className="mt-2 font-mono text-sm font-semibold">
                    <span className="text-[#FF8A24]">
                      {formatTemp(d.tempMaxC, tempUnit, 0)}
                    </span>
                    {" / "}
                    <span className="text-[#299BFF]">
                      {formatTemp(d.tempMinC, tempUnit, 0)}
                    </span>
                  </div>
                  {d.precipMm !== null ? (
                    <div className="mt-1 font-mono text-[11px] text-[#8C9EAF]">
                      {d.precipMm.toFixed(1)} mm
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
