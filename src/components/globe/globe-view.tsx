"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import { RotateCw, Search } from "lucide-react";
import { useUiStore } from "@/stores/ui-store";
import { detectWebGLSupport } from "@/lib/geo/selection";
import { LayerSelector } from "@/components/map/layer-selector";
import { Legend } from "@/components/map/legend";
import { MapControls } from "@/components/map/map-controls";
import {
  EventDetailPanel,
  type GeoEventSummary,
} from "@/components/map/event-detail-panel";
import {
  CityDetailPanel,
  type CitySummary,
} from "@/components/map/city-detail-panel";
import {
  CountryDetailPanel,
  type CountrySummary,
} from "@/components/map/country-detail-panel";
import { NoWebGLFallback, Skeleton } from "@/components/feedback/states";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

const GlobeCanvas = dynamic(
  () => import("@/components/globe/globe-canvas"),
  {
    ssr: false,
    loading: () => <Skeleton className="h-[540px] w-full" />,
  }
);

export function GlobeView({
  initialEvents,
  initialFetchedAt,
}: {
  initialEvents: GeoEventSummary[];
  initialFetchedAt: string;
}) {
  const tNav = useTranslations("nav");
  const layers = useUiStore((s) => s.layers);

  const [webglOk, setWebglOk] = useState<boolean | null>(null);
  const [tileStyle, setTileStyle] = useState<"dark" | "satellite">("dark");
  const [selected, setSelected] = useState<GeoEventSummary | null>(null);
  const [selectedCity, setSelectedCity] = useState<CitySummary | null>(null);
  const [selectedCountry, setSelectedCountry] = useState<CountrySummary | null>(null);
  const [focusTarget, setFocusTarget] = useState<{
    lat: number;
    lon: number;
    altitude?: number;
    nonce?: number;
  } | null>(null);
  const [zoomStep, setZoomStep] = useState<{ delta: number; nonce: number } | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [size, setSize] = useState({ width: 800, height: 540 });
  const containerRef = useRef<HTMLDivElement | null>(null);

  const {
    data: liveData,
    isFetching,
    refetch,
  } = useQuery<{ events: GeoEventSummary[]; fetchedAt: string }>({
    queryKey: ["live-events"],
    queryFn: async () => {
      const res = await fetch("/api/live-events?refresh=1");
      const json = (await res.json()) as {
        data: { events: GeoEventSummary[]; fetchedAt: string };
      };
      return json.data;
    },
    initialData: {
      events: initialEvents,
      fetchedAt: initialFetchedAt,
    },
    refetchInterval: 60_000,
  });

  const activeEvents = liveData?.events ?? initialEvents;

  useEffect(() => {
    setWebglOk(detectWebGLSupport());
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateSize = () => {
      setSize({
        width: Math.max(280, el.clientWidth),
        height: 540,
      });
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const visiblePoints = useMemo(() => {
    return activeEvents.filter((ev) => {
      if (ev.eventType === "earthquake") return layers.earthquakes;
      if (ev.eventType === "wildfire") return layers.wildfires;
      if (ev.eventType === "volcano") return layers.volcanoes;
      if (ev.eventType === "storm") return layers.storms;
      return true;
    });
  }, [activeEvents, layers]);

  async function handleGeocodeSearch(e: React.FormEvent) {
    e.preventDefault();
    if (searchQuery.trim().length < 2) return;
    try {
      const res = await fetch(
        `/api/geocode?q=${encodeURIComponent(searchQuery.trim())}`
      );
      const json = (await res.json()) as {
        data?: Array<{
          name: string;
          country?: string;
          latitude: number;
          longitude: number;
        }>;
      };
      const first = json.data?.[0];
      if (first) {
        setSelected(null);
        setSelectedCity({
          name: first.name,
          country: first.country ?? null,
          region: null,
          lat: first.latitude,
          lon: first.longitude,
          popMax: null,
        });
        setFocusTarget({
          lat: first.latitude,
          lon: first.longitude,
          altitude: 1.4,
          nonce: Date.now(),
        });
      }
    } catch {
      // Ignore geocode network failure
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="display text-[30px] leading-tight font-semibold text-[#E7EEF5]">
          {tNav("globe")}
        </h1>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-[5px] border border-[#1B2A38] bg-[#0A121B] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setTileStyle("dark")}
              className={`rounded-[4px] px-2.5 py-1 cursor-pointer ${
                tileStyle === "dark"
                  ? "bg-[#101B28] text-[#00D4E8]"
                  : "text-[#8C9EAF] hover:text-[#E7EEF5]"
              }`}
            >
              Dark Map
            </button>
            <button
              type="button"
              onClick={() => setTileStyle("satellite")}
              className={`rounded-[4px] px-2.5 py-1 cursor-pointer ${
                tileStyle === "satellite"
                  ? "bg-[#101B28] text-[#00D4E8]"
                  : "text-[#8C9EAF] hover:text-[#E7EEF5]"
              }`}
            >
              Satellite
            </button>
          </div>
          <form onSubmit={handleGeocodeSearch} className="flex items-center gap-2">
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Fly to city or region..."
              aria-label="Fly to city or region"
              className="w-56"
            />
            <Button type="submit" size="sm" variant="secondary" aria-label="Fly to location">
              <Search className="h-3.5 w-3.5" />
            </Button>
          </form>
        </div>
      </div>

      <div className="flex flex-col gap-4 lg:flex-row">
        {/* Left Controls */}
        <div className="w-full lg:w-60 shrink-0 space-y-3">
          <LayerSelector />
          <Legend />
        </div>

        {/* Globe Viewport */}
        <div
          ref={containerRef}
          className="relative flex-1 overflow-hidden rounded-[6px] border border-[#1B2A38] bg-[#05090F] min-h-[540px]"
        >
          {webglOk === false ? (
            <div className="flex h-[540px] items-center justify-center p-6">
              <NoWebGLFallback />
            </div>
          ) : webglOk === true ? (
            <GlobeCanvas
              points={visiblePoints}
              tileStyle={tileStyle}
              selectedCountryName={selectedCountry?.name}
              focusTarget={focusTarget}
              zoomStep={zoomStep}
              onSelectPoint={(ev) => {
                setSelectedCity(null);
                setSelectedCountry(null);
                setSelected(ev);
                setFocusTarget({ lat: ev.lat, lon: ev.lon, altitude: 1.5, nonce: Date.now() });
              }}
              onSelectCity={(city) => {
                setSelected(null);
                setSelectedCity(city);
                setFocusTarget({ lat: city.lat, lon: city.lon, altitude: 0.45, nonce: Date.now() });
              }}
              onSelectCountry={(country) => {
                setSelected(null);
                setSelectedCity(null);
                setSelectedCountry(country);
                setFocusTarget({ lat: country.lat, lon: country.lon, altitude: 0.85, nonce: Date.now() });
              }}
              width={size.width}
              height={size.height}
            />
          ) : (
            <Skeleton className="h-[540px] w-full" />
          )}

          <div className="absolute right-3 top-3 z-10">
            <MapControls
              onZoomIn={() => setZoomStep({ delta: -0.35, nonce: Date.now() })}
              onZoomOut={() => setZoomStep({ delta: 0.35, nonce: Date.now() })}
              onRecenter={() => setFocusTarget({ lat: 20, lon: 0, altitude: 2.1, nonce: Date.now() })}
              onNorthUp={() => setFocusTarget({ lat: 20, lon: 0, altitude: 2.1, nonce: Date.now() })}
              onToggle3d={() => {
                const target = selectedCity ?? selected ?? focusTarget;
                const q = target
                  ? `?lat=${target.lat.toFixed(4)}&lon=${target.lon.toFixed(4)}&zoom=9`
                  : "";
                window.location.href = `/map${q}`;
              }}
              onFullscreen={() => containerRef.current?.requestFullscreen?.()}
            />
          </div>

          <div className="absolute bottom-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2 rounded-[5px] border border-[#1B2A38] bg-[#0A121B]/90 px-3 py-2 text-xs">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-[#E7EEF5]">
                {visiblePoints.length} live markers (all active)
              </span>
              <span className="font-mono text-[11px] text-[#8C9EAF]">
                Auto-refresh 60s · {new Date(liveData.fetchedAt).toISOString().slice(11, 19)} UTC
              </span>
              <button
                type="button"
                onClick={() => void refetch()}
                disabled={isFetching}
                className="inline-flex items-center gap-1 rounded-[4px] border border-[#1B2A38] bg-[#101B28] px-2 py-0.5 text-[11px] text-[#00D4E8] hover:border-[#00D4E8]/60 cursor-pointer disabled:opacity-50"
              >
                <RotateCw className={`h-3 w-3 ${isFetching ? "animate-spin" : ""}`} />
                Refresh
              </button>
            </div>
            <Link href="/replay" className="text-[#00D4E8] hover:underline">
              Open Temporal Replay →
            </Link>
          </div>
        </div>

        {/* Right Detail Panel */}
        <EventDetailPanel event={selected} onClose={() => setSelected(null)} />
        {!selectedCity ? (
          <CountryDetailPanel
            country={selectedCountry}
            onClose={() => setSelectedCountry(null)}
            onSelectCity={(city) => {
              setSelected(null);
              setSelectedCity(city);
              setFocusTarget({ lat: city.lat, lon: city.lon, altitude: 0.45, nonce: Date.now() });
            }}
          />
        ) : null}
        <CityDetailPanel
          city={selectedCity}
          events={visiblePoints}
          backCountryName={selectedCountry?.name}
          onBackToCountry={
            selectedCountry
              ? () => {
                  setSelectedCity(null);
                  setFocusTarget({
                    lat: selectedCountry.lat,
                    lon: selectedCountry.lon,
                    altitude: 0.85,
                    nonce: Date.now(),
                  });
                }
              : undefined
          }
          onClose={() => setSelectedCity(null)}
          onSelectEvent={(ev) => {
            setSelectedCity(null);
            setSelected(ev);
            setFocusTarget({ lat: ev.lat, lon: ev.lon, altitude: 1.5, nonce: Date.now() });
          }}
        />
      </div>
    </div>
  );
}
