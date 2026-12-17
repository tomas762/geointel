# GeoIntel — The world. In real time.

Public geospatial intelligence platform tracking global seismic activity, wildfires, volcanic events, tropical storms, and weather across **26 routes** in **English (`en`)** and **Portuguese (`pt`)**, built with strict scientific integrity and zero fabricated metrics.

## Key Capabilities

- **3D Command Globe (`/globe`) & 2D Map (`/map`)**: Interactive `react-globe.gl` / Three.js globe with ESRI basemaps, 7,342 clickable world cities, clickable countries, IPMA-style live city weather, uncapped live event feed with 60s refresh, and MapLibre GL + OpenFreeMap 2D clustering + Turf spatial selection.
- **Hazard Intelligence Modules**:
  - **Earthquakes (`/earthquakes`)**: USGS feeds + FDSN queryable magnitude/depth analytics (`mmi`, `tsunami`, `alert` shown only when reported by USGS).
  - **Wildfires (`/wildfires`)**: NASA EONET wildfire events + optional NASA FIRMS VIIRS/MODIS thermal detections (explicitly separating thermal detections from unique fires).
  - **Volcanoes (`/volcanoes`) & Storms (`/storms`)**: Multi-observation EONET timelines + NOAA NHC storm tracks with explicit basin coverage notices.
  - **Weather (`/weather`)**: Open-Meteo geocoding, current conditions, hourly and 7-day forecasts with unit & timezone preferences.
- **Analytics, Replay & Comparison**:
  - **Analytics (`/analytics`, `/analytics/regions`, `/analytics/trends`)**: Historical aggregations with explicit per-source coverage windows.
  - **Temporal Replay (`/replay`)**: Pure `ReplayEngine` (`1x/2x/5x/10x`, scrub, play/pause via `Space`).
  - **Region Compare (`/compare`)**: Side-by-side comparison of up to 4 regions with synchronized charts.
- **Operational Tools & Transparency**:
  - `/search` (coordinate/ID/text parser), `/saved` (versioned corruption-safe `localStorage`), `/reports` (4-step printable PDF builder), `/exports` (formula-injection-safe CSV, JSON, GeoJSON).
  - `/sources`, `/status` (real calculated `source_health` or `"No measurements"`, never fake 100% uptime), `/settings`, `/about`, `/methodology`, `/docs`.

## Architecture & Scientific Integrity

- **Provider Isolation**: Independent HTTP clients with timeouts, exponential backoff, host allowlists, and Zod schemas (`src/server/providers/{usgs,eonet,firms,openmeteo,noaa}`).
- **Observation vs. Event Model**: Multi-geometry feeds (e.g. EONET) map to 1 `events` row + N `event_observations` rows (`UNIQUE(source, external_id)`).
- **Graceful Fallback**: When PostgreSQL/PostGIS or Redis are unavailable locally, read services fall back cleanly to live upstream endpoints.
- **Security**: CSP and security headers in `next.config.ts`, constant-time Bearer auth on `/api/internal/ingest`, parameterized Drizzle/PostGIS queries, and formula-injection-safe CSV exports.

## Verified Quality Metrics

- **Unit Tests**: 41/41 passing across 16 Vitest suites (`npm test`).
- **E2E & Accessibility**: 35/35 Playwright tests passing across 14 specs (`npx playwright test`), including `axe-core` with 0 serious/critical violations on all 26 routes and 0 horizontal overflow across 7 viewports (`1920`, `1440`, `1280`, `1024`, `768`, `390`, `320`).
- **Landing Web Vitals (local production build)**: `TTFB 22–32 ms`, `FCP 148–208 ms`, `LCP 208–248 ms`, `CLS 0`.

## Local Development

```bash
cp .env.example .env.local
npm install
docker compose up -d
npm run check      # lint + typecheck + vitest + next build
npm run start
```

## Deployment

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for Vercel + Neon/Supabase PostGIS + Upstash Redis + GitHub Actions scheduled ingestion setup.

> **Disclaimer:** GeoIntel is an analytical and informational platform and does not replace official emergency or civil protection warning systems.
