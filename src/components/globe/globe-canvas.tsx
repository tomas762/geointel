"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Globe, { type GlobeMethods } from "react-globe.gl";
import type { GeoEventSummary } from "@/components/map/event-detail-panel";
import type { CitySummary } from "@/components/map/city-detail-panel";
import type { CountrySummary } from "@/components/map/country-detail-panel";

const EVENT_COLORS: Record<string, string> = {
  earthquake: "#FF5252",
  wildfire: "#FF8A24",
  volcano: "#A855F7",
  storm: "#299BFF",
  other: "#8C9EAF",
};

interface CountryFeature {
  type: "Feature";
  geometry: Record<string, unknown>;
  properties: {
    NAME?: string;
    ISO_A2?: string;
    CONTINENT?: string;
    LABEL_X?: number;
    LABEL_Y?: number;
  };
}

interface SlimCity {
  n: string;
  c: string | null;
  r: string | null;
  i: string | null;
  la: number;
  lo: number;
  p: number;
  s: number;
}

interface GlobeLabel {
  lat: number;
  lng: number;
  text: string;
  city: CitySummary;
}

export interface GlobeCanvasProps {
  points: GeoEventSummary[];
  tileStyle?: "dark" | "satellite";
  selectedCountryName?: string | null;
  focusTarget: { lat: number; lon: number; altitude?: number; nonce?: number } | null;
  zoomStep?: { delta: number; nonce: number } | null;
  onSelectPoint: (ev: GeoEventSummary) => void;
  onSelectCity?: (city: CitySummary) => void;
  onSelectCountry?: (country: CountrySummary) => void;
  width: number;
  height: number;
}

export default function GlobeCanvas({
  points,
  tileStyle = "dark",
  selectedCountryName,
  focusTarget,
  zoomStep,
  onSelectPoint,
  onSelectCity,
  onSelectCountry,
  width,
  height,
}: GlobeCanvasProps) {
  const globeRef = useRef<GlobeMethods | undefined>(undefined);
  const [countries, setCountries] = useState<CountryFeature[]>([]);
  const [places, setPlaces] = useState<SlimCity[]>([]);

  useEffect(() => {
    fetch("/geo/ne_110m_countries.geojson")
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { features?: CountryFeature[] } | null) => {
        if (json?.features) {
          setCountries(json.features);
        }
      })
      .catch(() => {});

    fetch("/geo/world-cities.json")
      .then((res) => (res.ok ? res.json() : null))
      .then((json: SlimCity[] | null) => {
        if (Array.isArray(json)) {
          setPlaces(json);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const globe = globeRef.current;
    if (!globe) return;
    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const controls = globe.controls();
    if (controls) {
      controls.autoRotate = !reducedMotion;
      controls.autoRotateSpeed = 0.25;
    }
    globe.pointOfView({ lat: 38.7, lng: -9.1, altitude: 1.8 }, 0);
  }, []);

  useEffect(() => {
    const globe = globeRef.current;
    if (!globe || !focusTarget) return;
    globe.pointOfView(
      {
        lat: focusTarget.lat,
        lng: focusTarget.lon,
        altitude: focusTarget.altitude ?? 1.4,
      },
      700
    );
  }, [focusTarget]);

  useEffect(() => {
    const globe = globeRef.current;
    if (!globe || !zoomStep) return;
    const current = globe.pointOfView();
    const nextAlt = Math.min(3.5, Math.max(0.08, (current.altitude ?? 1.8) + zoomStep.delta));
    globe.pointOfView({ ...current, altitude: nextAlt }, 300);
  }, [zoomStep]);

  const labelsData = useMemo<GlobeLabel[]>(() => {
    if (selectedCountryName) {
      const countryCities = places.filter(
        (p) => p.c?.toLowerCase() === selectedCountryName.toLowerCase()
      );
      if (countryCities.length > 0) {
        return countryCities.slice(0, 200).map((p) => ({
          lat: p.la,
          lng: p.lo,
          text: p.n,
          city: {
            name: p.n,
            country: p.c,
            region: p.r,
            lat: p.la,
            lon: p.lo,
            popMax: p.p || null,
          },
        }));
      }
    }

    return places
      .filter((p) => p.s <= 3)
      .slice(0, 90)
      .map((p) => ({
        lat: p.la,
        lng: p.lo,
        text: p.n,
        city: {
          name: p.n,
          country: p.c,
          region: p.r,
          lat: p.la,
          lon: p.lo,
          popMax: p.p || null,
        },
      }));
  }, [places, selectedCountryName]);

  const pulseRings = useMemo(
    () =>
      points
        .filter((p) => (p.mag ?? 0) >= 4.0 || p.eventType === "storm" || p.eventType === "volcano")
        .slice(0, 14),
    [points]
  );

  const tileUrl = useMemo(() => {
    if (tileStyle === "satellite") {
      return (x: number, y: number, l: number) =>
        `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${l}/${y}/${x}`;
    }
    return (x: number, y: number, l: number) =>
      `https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/${l}/${y}/${x}`;
  }, [tileStyle]);

  function handlePolygonClick(poly: object) {
    if (!onSelectCountry) return;
    const f = poly as CountryFeature;
    const name = f.properties.NAME ?? "Unknown";
    const iso = f.properties.ISO_A2 ?? "--";
    const lat = f.properties.LABEL_Y ?? 20;
    const lon = f.properties.LABEL_X ?? 0;

    const cities: CitySummary[] = places
      .filter(
        (p) =>
          (iso !== "-99" && p.i === iso) ||
          p.c?.toLowerCase() === name.toLowerCase()
      )
      .map((p) => ({
        name: p.n,
        country: p.c ?? name,
        region: p.r,
        lat: p.la,
        lon: p.lo,
        popMax: p.p || null,
      }));

    onSelectCountry({
      name,
      isoA2: iso,
      continent: f.properties.CONTINENT ?? null,
      lat,
      lon,
      cities,
    });
  }

  return (
    <Globe
      ref={globeRef}
      width={width}
      height={height}
      backgroundColor="#05090F"
      globeImageUrl="/textures/earth-blue-marble.jpg"
      globeTileEngineUrl={tileUrl}
      showAtmosphere={true}
      atmosphereColor="#00D4E8"
      atmosphereAltitude={0.1}
      polygonsData={countries}
      polygonCapColor={(d: object) => {
        const name = (d as CountryFeature).properties?.NAME;
        return selectedCountryName && name === selectedCountryName
          ? "rgba(0, 212, 232, 0.16)"
          : "rgba(0, 0, 0, 0.01)";
      }}
      polygonSideColor={() => "rgba(0, 212, 232, 0.06)"}
      polygonStrokeColor={(d: object) => {
        const name = (d as CountryFeature).properties?.NAME;
        return selectedCountryName && name === selectedCountryName
          ? "#00D4E8"
          : "rgba(0, 212, 232, 0.25)";
      }}
      polygonAltitude={0.002}
      onPolygonClick={handlePolygonClick}
      labelsData={labelsData}
      labelLat={(d: object) => (d as GlobeLabel).lat}
      labelLng={(d: object) => (d as GlobeLabel).lng}
      labelText={(d: object) => (d as GlobeLabel).text}
      labelSize={0.3}
      labelDotRadius={0.12}
      labelColor={() => "rgba(231, 238, 245, 0.62)"}
      labelAltitude={0.015}
      labelResolution={2}
      onLabelClick={(d: object) => {
        const label = d as GlobeLabel;
        if (onSelectCity) onSelectCity(label.city);
      }}
      pointsData={points}
      pointLat={(d) => (d as GeoEventSummary).lat}
      pointLng={(d) => (d as GeoEventSummary).lon}
      pointColor={(d) =>
        EVENT_COLORS[(d as GeoEventSummary).eventType] ?? "#8C9EAF"
      }
      pointRadius={(d) => {
        const mag = (d as GeoEventSummary).mag;
        return typeof mag === "number" ? Math.max(0.18, mag * 0.065) : 0.22;
      }}
      pointAltitude={0.004}
      pointResolution={20}
      ringsData={pulseRings}
      ringLat={(d: object) => (d as GeoEventSummary).lat}
      ringLng={(d: object) => (d as GeoEventSummary).lon}
      ringColor={(d: object) =>
        EVENT_COLORS[(d as GeoEventSummary).eventType] ?? "#00D4E8"
      }
      ringMaxRadius={2.4}
      ringPropagationSpeed={1.1}
      ringRepeatPeriod={2800}
      pointLabel={(d) => {
        const ev = d as GeoEventSummary;
        const safe = ev.title.replace(
          /[&<>"']/g,
          (c) => `&#${c.codePointAt(0)};`
        );
        return `<div style="background:#0A121B;border:1px solid #2A4054;padding:7px 9px;border-radius:4px;color:#E7EEF5;font-size:12px;">
          <strong>${safe}</strong><br/>
          <span style="color:#8C9EAF">${ev.lat.toFixed(2)}, ${ev.lon.toFixed(2)}</span>
        </div>`;
      }}
      onPointClick={(d) => onSelectPoint(d as GeoEventSummary)}
    />
  );
}
