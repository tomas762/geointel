# Case Study — GeoIntel

## Problem

Public hazard dashboards often mix illustrative placeholders with live telemetry, hide data staleness, or conflate satellite thermal detections with unique wildfires. GeoIntel was engineered to deliver a responsive, 26-route geospatial intelligence platform where every metric is traceable to its upstream provider and every failure mode degrades gracefully.

## Key Engineering Decisions

1. **Observation vs. Event Normalization**:
   Upstream feeds like NASA EONET emit multiple geometries per event over time. Normalizing into `events` (1 row per `(source, external_id)`) and `event_observations` (N timestamped geometries) prevents double-counting in dashboard KPIs and analytics while enabling accurate storm tracks and temporal replay.
2. **Scientific Integrity by Construction**:
   Fields without verified upstream data (burned area, risk levels, fake 100% uptime) are omitted rather than synthesized. `/status` reports `"No measurements"` until `source_health` records real runs, and `/wildfires` operates with EONET alone when `FIRMS_MAP_KEY` is unconfigured.
3. **Instant Client URL State on Heavy Maps**:
   Using `window.history.replaceState` for client-side filter state in `MapView` keeps filter interactions synchronous instead of blocking on `force-dynamic` server roundtrips.
4. **3D Globe + World City Weather**:
   Combined `react-globe.gl` + ESRI basemaps + 7,342 world cities (`public/geo/world-cities.json`) + `/api/weather` (Open-Meteo) with WebGL detection and automatic fallback to 2D/list views when WebGL is unavailable.

## Verification

- **41/41** Vitest unit tests (normalizers, replay engine, filters, geo selection, CSV safety, settings/status).
- **35/35** Playwright E2E tests including `axe-core` WCAG AA audits across all **26 routes** and **7 viewports**.
- **Landing Performance**: `LCP 208–248 ms`, `CLS 0`, strict CSP headers verified with 0 violations.
