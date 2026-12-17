"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  Map as MapLibreMap,
  setWorkerUrl,
  type GeoJSONSource,
  type MapLayerMouseEvent,
  type MapMouseEvent,
} from "maplibre-gl";
import { usePathname } from "@/i18n/navigation";
import { useUiStore } from "@/stores/ui-store";
import {
  isPointInSelection,
  type RegionSelection,
} from "@/lib/geo/selection";
import { parseMapFilters } from "@/lib/geo/filters";
import {
  EventDetailPanel,
  type GeoEventSummary,
} from "@/components/map/event-detail-panel";
import { MapControls } from "@/components/map/map-controls";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

const EVENT_COLORS: Record<string, string> = {
  earthquake: "#FF5252",
  wildfire: "#FF8A24",
  volcano: "#A855F7",
  storm: "#299BFF",
  other: "#8C9EAF",
};

export function MapView({
  initialEvents,
}: {
  initialEvents: GeoEventSummary[];
}) {
  const tNav = useTranslations("nav");
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const layers = useUiStore((s) => s.layers);

  const filters = useMemo(() => {
    const obj: Record<string, string> = {};
    searchParams.forEach((v, k) => {
      obj[k] = v;
    });
    return parseMapFilters(obj);
  }, [searchParams]);

  const [selected, setSelected] = useState<GeoEventSummary | null>(null);
  const [selectionMode, setSelectionMode] = useState<"none" | "bbox" | "radius">("none");
  const [regionSelection, setRegionSelection] = useState<RegionSelection>({ mode: "none" });
  const [cursorCoords, setCursorCoords] = useState<{ lat: number; lon: number } | null>(null);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);

  const filteredEvents = useMemo(() => {
    const activeTypes = new Set(filters.types.split(",").filter(Boolean));
    const q = filters.q.trim().toLowerCase();
    return initialEvents.filter((ev) => {
      if (!activeTypes.has(ev.eventType)) return false;
      if (ev.eventType === "earthquake" && !layers.earthquakes) return false;
      if (ev.eventType === "wildfire" && !layers.wildfires) return false;
      if (ev.eventType === "volcano" && !layers.volcanoes) return false;
      if (ev.eventType === "storm" && !layers.storms) return false;
      if (filters.minMag > 0 && (ev.mag ?? 0) < filters.minMag) return false;
      if (q && !ev.title.toLowerCase().includes(q)) return false;
      if (!isPointInSelection(ev.lat, ev.lon, regionSelection)) return false;
      return true;
    });
  }, [initialEvents, filters, layers, regionSelection]);

  function updateUrlParam(key: string, value: string) {
    const next = new URLSearchParams(searchParams.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    const qs = next.toString();
    window.history.replaceState(null, "", qs ? `${pathname}?${qs}` : pathname);
  }

  useEffect(() => {
    const el = mapContainerRef.current;
    if (!el || mapRef.current) return;

    setWorkerUrl("/maplibre-gl-worker.mjs");

    const map = new MapLibreMap({
      container: el,
      style: "https://tiles.openfreemap.org/styles/dark",
      center: [0, 20],
      zoom: 1.6,
    });

    map.on("mousemove", (e: MapMouseEvent) => {
      setCursorCoords({ lat: e.lngLat.lat, lon: e.lngLat.lng });
    });

    map.on("load", () => {
      map.addSource("events", {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
        cluster: true,
        clusterMaxZoom: 12,
        clusterRadius: 45,
      });

      map.addLayer({
        id: "clusters",
        type: "circle",
        source: "events",
        filter: ["has", "point_count"],
        paint: {
          "circle-color": "#00D4E8",
          "circle-radius": ["step", ["get", "point_count"], 16, 20, 22, 100, 28],
          "circle-opacity": 0.85,
        },
      });

      map.addLayer({
        id: "cluster-count",
        type: "symbol",
        source: "events",
        filter: ["has", "point_count"],
        layout: {
          "text-field": "{point_count_abbreviated}",
          "text-size": 12,
        },
        paint: { "text-color": "#060B12" },
      });

      map.addLayer({
        id: "unclustered-point",
        type: "circle",
        source: "events",
        filter: ["!", ["has", "point_count"]],
        paint: {
          "circle-color": ["get", "color"],
          "circle-radius": 6,
          "circle-stroke-width": 1.5,
          "circle-stroke-color": "#060B12",
        },
      });

      map.on("click", "unclustered-point", (e: MapLayerMouseEvent) => {
        const feat = e.features?.[0];
        if (!feat?.properties) return;
        const id = Number(feat.properties.id);
        const found = initialEvents.find((ev) => ev.id === id);
        if (found) setSelected(found);
      });
    });

    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [initialEvents]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (typeof filters.lon === "number" && typeof filters.lat === "number") {
      map.jumpTo({
        center: [filters.lon, filters.lat],
        zoom: typeof filters.zoom === "number" ? filters.zoom : 10,
      });
    }
  }, [filters.lat, filters.lon, filters.zoom]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const src = map.getSource("events") as GeoJSONSource | undefined;
    if (!src) return;
    src.setData({
      type: "FeatureCollection",
      features: filteredEvents.map((ev) => ({
        type: "Feature",
        geometry: { type: "Point", coordinates: [ev.lon, ev.lat] },
        properties: {
          id: ev.id,
          title: ev.title,
          color: EVENT_COLORS[ev.eventType] ?? "#8C9EAF",
        },
      })),
    });
  }, [filteredEvents]);

  function applySampleRegion(mode: "none" | "bbox" | "radius") {
    setSelectionMode(mode);
    if (mode === "none") setRegionSelection({ mode: "none" });
    else if (mode === "bbox")
      setRegionSelection({ mode: "bbox", bbox: [-20, 25, 40, 65] });
    else
      setRegionSelection({ mode: "radius", center: [-9.14, 38.72], radiusKm: 1500 });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold text-[#E7EEF5]">{tNav("map")}</h1>
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="primary">{filteredEvents.length} events</Badge>
          {cursorCoords ? (
            <span className="font-mono text-xs text-[#8C9EAF]">
              {cursorCoords.lat.toFixed(2)}, {cursorCoords.lon.toFixed(2)}
            </span>
          ) : null}
        </div>
      </div>

      <div className="flex flex-col gap-4 lg:flex-row">
        {/* Filter Sidebar */}
        <aside className="w-full lg:w-64 shrink-0 rounded-[10px] border border-[#233443] bg-[#0C1520] p-4 space-y-4">
          <div className="text-xs font-semibold text-[#E7EEF5]">Filters</div>
          <Input
            value={filters.q}
            onChange={(e) => updateUrlParam("q", e.target.value)}
            placeholder="Filter by title..."
            aria-label="Filter events by title"
          />

          <div className="space-y-1.5">
            <div className="text-xs text-[#8C9EAF]">Timeframe</div>
            <div className="grid grid-cols-3 gap-1">
              {(["24h", "7d", "30d"] as const).map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => updateUrlParam("window", w)}
                  className={`rounded-[6px] border px-2 py-1 font-mono text-xs cursor-pointer ${
                    filters.window === w
                      ? "border-[#00D4E8] bg-[#00D4E8]/15 text-[#00D4E8]"
                      : "border-[#233443] bg-[#121F2C] text-[#8C9EAF]"
                  }`}
                >
                  {w}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-xs text-[#8C9EAF]">Region Selection (Turf)</div>
            <div className="grid grid-cols-3 gap-1">
              {(["none", "bbox", "radius"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => applySampleRegion(m)}
                  className={`rounded-[6px] border px-2 py-1 text-xs capitalize cursor-pointer ${
                    selectionMode === m
                      ? "border-[#00D4E8] bg-[#00D4E8]/15 text-[#00D4E8]"
                      : "border-[#233443] bg-[#121F2C] text-[#8C9EAF]"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* MapLibre Canvas */}
        <div className="relative flex-1 overflow-hidden rounded-[10px] border border-[#233443] bg-[#060B12] min-h-[540px]">
          <div ref={mapContainerRef} className="h-[540px] w-full" />
          <div className="absolute right-3 top-3 z-10">
            <MapControls
              onZoomIn={() => mapRef.current?.zoomIn()}
              onZoomOut={() => mapRef.current?.zoomOut()}
              onRecenter={() => mapRef.current?.flyTo({ center: [0, 20], zoom: 1.6 })}
              onNorthUp={() => mapRef.current?.resetNorth()}
            />
          </div>
        </div>

        <EventDetailPanel event={selected} onClose={() => setSelected(null)} />
      </div>
    </div>
  );
}
