"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  Map as MapLibreMap,
  Popup,
  setWorkerUrl,
  type GeoJSONSource,
  type MapLayerMouseEvent,
  type MapMouseEvent,
  type StyleSpecification,
  type ExpressionSpecification,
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

const INK = "#05090F";
const LAND = "#0B1621";
const LAND_SOFT = "#0D1A27";

/** Retint the OpenFreeMap dark style into the GeoIntel palette and drop the visual noise. */
function tuneBasemap(map: MapLibreMap) {
  const style = map.getStyle() as StyleSpecification | undefined;
  if (!style) return;
  const set = (id: string, prop: string, value: unknown) => {
    try {
      map.setPaintProperty(id, prop as never, value as never);
    } catch {
      /* layer or property absent in this style version */
    }
  };
  const hide = (id: string) => {
    try {
      map.setLayoutProperty(id, "visibility", "none");
    } catch {
      /* ignore */
    }
  };

  for (const layer of style.layers) {
    const id = layer.id;
    if (id === "background") set(id, "background-color", LAND);
    else if (id === "water") set(id, "fill-color", INK);
    else if (id.startsWith("landcover") || id.startsWith("landuse")) {
      set(id, "fill-color", LAND_SOFT);
      set(id, "fill-opacity", 0.7);
    } else if (id === "waterway") set(id, "line-color", "#0A1420");
    else if (
      id === "building" ||
      id.startsWith("aeroway") ||
      id.startsWith("railway") ||
      id.startsWith("road_") ||
      id === "highway_path" ||
      id === "highway_minor"
    )
      hide(id);
    else if (id.startsWith("highway_name")) hide(id);
    else if (id.startsWith("highway_")) {
      if (id.includes("casing")) hide(id);
      else set(id, "line-color", "#16283A");
    } else if (id === "boundary_state") hide(id);
    else if (id.startsWith("boundary_country")) {
      set(id, "line-color", "#2A4054");
      set(id, "line-opacity", 0.8);
    } else if (id === "water_name") {
      set(id, "text-color", "#1F3347");
      set(id, "text-halo-width", 0);
    } else if (layer.type === "symbol" && id.startsWith("place_")) {
      const major =
        id === "place_country_major" ||
        id === "place_country_minor" ||
        id === "place_country_other";
      set(id, "text-color", major ? "#6F8296" : "#8C9EAF");
      set(id, "text-halo-color", INK);
      set(id, "text-halo-width", 1.4);
      set(id, "text-opacity", major ? 0.9 : 0.75);
      if (id === "place_other" || id === "place_suburb" || id === "place_village") hide(id);
    }
  }
}

const ESC: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

function popupHtml(title: string, mag: number | null, color: string) {
  const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ESC[c] ?? c);
  return `<div style="display:flex;gap:8px;align-items:flex-start">
    <span style="margin-top:4px;width:7px;height:7px;border-radius:99px;background:${esc(color)};box-shadow:0 0 10px ${esc(color)};flex:none"></span>
    <div style="font-size:12px;line-height:1.35">
      <div style="font-weight:600">${esc(title)}</div>
      ${mag !== null ? `<div style="margin-top:2px;font-family:var(--font-ibm-plex-mono),monospace;font-size:10.5px;letter-spacing:.08em;color:#8C9EAF">M ${mag.toFixed(1)}</div>` : ""}
    </div></div>`;
}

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
  const [mapReady, setMapReady] = useState(false);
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
      attributionControl: { compact: true },
    });

    const popup = new Popup({ closeButton: false, closeOnClick: false, offset: 12 });

    map.on("mousemove", (e: MapMouseEvent) => {
      setCursorCoords({ lat: e.lngLat.lat, lon: e.lngLat.lng });
    });

    map.on("load", () => {
      tuneBasemap(map);

      map.addSource("events", {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
        cluster: true,
        clusterMaxZoom: 10,
        clusterRadius: 42,
      });

      // clusters: dark disc, cyan hairline, soft halo behind
      map.addLayer({
        id: "clusters-halo",
        type: "circle",
        source: "events",
        filter: ["has", "point_count"],
        paint: {
          "circle-color": "#00D4E8",
          "circle-radius": ["step", ["get", "point_count"], 24, 20, 30, 100, 38],
          "circle-opacity": 0.1,
          "circle-blur": 0.8,
        },
      });
      map.addLayer({
        id: "clusters",
        type: "circle",
        source: "events",
        filter: ["has", "point_count"],
        paint: {
          "circle-color": "#07111B",
          "circle-radius": ["step", ["get", "point_count"], 14, 20, 18, 100, 23],
          "circle-stroke-width": 1.25,
          "circle-stroke-color": "#00D4E8",
          "circle-stroke-opacity": 0.85,
        },
      });
      map.addLayer({
        id: "cluster-count",
        type: "symbol",
        source: "events",
        filter: ["has", "point_count"],
        layout: {
          "text-field": "{point_count_abbreviated}",
          "text-size": 11,
          "text-font": ["Noto Sans Bold"],
        },
        paint: { "text-color": "#E7EEF5" },
      });

      // single events: wide soft glow + crisp core sized by magnitude
      const sizeByMag: ExpressionSpecification = [
        "interpolate",
        ["linear"],
        ["coalesce", ["get", "mag"], 2],
        0, 2.4,
        3, 3.6,
        5, 6,
        7, 10,
      ];
      map.addLayer({
        id: "event-glow",
        type: "circle",
        source: "events",
        filter: ["!", ["has", "point_count"]],
        paint: {
          "circle-color": ["get", "color"],
          "circle-radius": ["*", sizeByMag, 2.6],
          "circle-opacity": 0.22,
          "circle-blur": 1,
        },
      });
      map.addLayer({
        id: "selected-ring",
        type: "circle",
        source: "events",
        filter: ["==", ["get", "id"], -1],
        paint: {
          "circle-color": "rgba(0,0,0,0)",
          "circle-radius": ["+", sizeByMag, 7],
          "circle-stroke-width": 1.5,
          "circle-stroke-color": "#E7EEF5",
        },
      });
      map.addLayer({
        id: "unclustered-point",
        type: "circle",
        source: "events",
        filter: ["!", ["has", "point_count"]],
        paint: {
          "circle-color": ["get", "color"],
          "circle-radius": sizeByMag,
          "circle-stroke-width": 1,
          "circle-stroke-color": INK,
          "circle-opacity": 0.95,
        },
      });

      map.on("click", "unclustered-point", (e: MapLayerMouseEvent) => {
        const feat = e.features?.[0];
        if (!feat?.properties) return;
        const id = Number(feat.properties.id);
        const found = initialEvents.find((ev) => ev.id === id);
        if (found) setSelected(found);
      });

      map.on("click", "clusters", async (e: MapLayerMouseEvent) => {
        const feat = e.features?.[0];
        if (!feat?.properties) return;
        const src = map.getSource("events") as GeoJSONSource;
        const zoom = await src.getClusterExpansionZoom(Number(feat.properties.cluster_id));
        const geom = feat.geometry as GeoJSON.Point;
        map.easeTo({ center: geom.coordinates as [number, number], zoom: zoom + 0.2, duration: 600 });
      });

      for (const layer of ["unclustered-point", "clusters"]) {
        map.on("mouseenter", layer, () => {
          map.getCanvas().style.cursor = "pointer";
        });
        map.on("mouseleave", layer, () => {
          map.getCanvas().style.cursor = "";
          popup.remove();
        });
      }
      map.on("mousemove", "unclustered-point", (e: MapLayerMouseEvent) => {
        const feat = e.features?.[0];
        if (!feat?.properties) return;
        const geom = feat.geometry as GeoJSON.Point;
        const mag = feat.properties.mag;
        popup
          .setLngLat(geom.coordinates as [number, number])
          .setHTML(
            popupHtml(
              String(feat.properties.title),
              typeof mag === "number" ? mag : null,
              String(feat.properties.color)
            )
          )
          .addTo(map);
      });

      setMapReady(true);
    });

    mapRef.current = map;
    const ro = new ResizeObserver(() => map.resize());
    ro.observe(el);
    return () => {
      popup.remove();
      ro.disconnect();
      map.remove();
      mapRef.current = null;
      setMapReady(false);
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

  // The source only exists after "load"; mapReady re-runs this once it does.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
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
          mag: typeof ev.mag === "number" ? ev.mag : null,
          color: EVENT_COLORS[ev.eventType] ?? "#8C9EAF",
        },
      })),
    });
  }, [filteredEvents, mapReady]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    map.setFilter("selected-ring", ["==", ["get", "id"], selected?.id ?? -1]);
  }, [selected, mapReady]);

  function applySampleRegion(mode: "none" | "bbox" | "radius") {
    setSelectionMode(mode);
    if (mode === "none") setRegionSelection({ mode: "none" });
    else if (mode === "bbox")
      setRegionSelection({ mode: "bbox", bbox: [-20, 25, 40, 65] });
    else
      setRegionSelection({ mode: "radius", center: [-9.14, 38.72], radiusKm: 1500 });
  }

  const chip = (active: boolean) =>
    `rounded-[3px] border px-2 py-1.5 font-mono text-[11px] uppercase tracking-[0.08em] transition-colors duration-150 cursor-pointer ${
      active
        ? "border-[#00D4E8] bg-[#00D4E8] font-semibold text-[#05090F]"
        : "border-[#1B2A38] bg-[#0A121B] text-[#8C9EAF] hover:border-[#2A4054] hover:text-[#E7EEF5]"
    }`;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow text-[#00D4E8]">{tNav("map")}</p>
          <h1 className="display mt-1.5 text-[34px] leading-none font-semibold text-[#E7EEF5]">
            {tNav("map")}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {cursorCoords ? (
            <span className="tabular font-mono text-[11px] tracking-wide text-[#6F8296]">
              {cursorCoords.lat.toFixed(2)}° {cursorCoords.lon.toFixed(2)}°
            </span>
          ) : null}
          <Badge tone="primary">{filteredEvents.length} events</Badge>
        </div>
      </div>

      <div className="flex flex-col gap-4 lg:flex-row">
        {/* Filter Sidebar */}
        <aside className="panel w-full shrink-0 space-y-5 p-4 lg:w-64">
          <div className="eyebrow text-[#E7EEF5]">Filters</div>
          <Input
            value={filters.q}
            onChange={(e) => updateUrlParam("q", e.target.value)}
            placeholder="Filter by title..."
            aria-label="Filter events by title"
          />

          <div className="space-y-2">
            <div className="eyebrow">Timeframe</div>
            <div className="grid grid-cols-3 gap-1">
              {(["24h", "7d", "30d"] as const).map((w) => (
                <button
                  key={w}
                  type="button"
                  aria-pressed={filters.window === w}
                  onClick={() => updateUrlParam("window", w)}
                  className={chip(filters.window === w)}
                >
                  {w}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="eyebrow">Region Selection (Turf)</div>
            <div className="grid grid-cols-3 gap-1">
              {(["none", "bbox", "radius"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  aria-pressed={selectionMode === m}
                  onClick={() => applySampleRegion(m)}
                  className={chip(selectionMode === m)}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* MapLibre Canvas */}
        <div className="panel relative min-h-[560px] flex-1 overflow-hidden">
          <div ref={mapContainerRef} className="h-[560px] w-full" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 shadow-[inset_0_0_90px_rgba(5,9,15,0.85)]"
          />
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
