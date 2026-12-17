# GeoIntel — Architecture

## Directory Structure
- `src/app/[locale]/` — App Router pages (26 routes, `next-intl` EN + PT-PT)
- `src/app/api/` — Route handlers (`/api/events`, `/api/sources`, `/api/health`, `/api/internal/ingest`, etc.)
- `src/server/providers/{usgs,eonet,firms,openmeteo,noaa}/` — HTTP clients (timeout, exponential backoff retry, host allowlist) + Zod schemas
- `src/server/normalizers/` — Provider DTO → `GeoEvent`, `EarthquakeEvent`, `FireDetection`, `StormObservation`, `WeatherSnapshot`
- `src/server/ingestion/` — Idempotent runner (`UNIQUE(source, external_id)`), records `ingestion_runs` & `source_health`
- `src/server/repositories/` — Drizzle ORM + parameterized PostGIS queries
- `src/server/services/` — Domain rules, aggregations, export builders
- `src/server/cache/` — Redis cache (stale-while-error) + IP rate limiter
- `src/db/` — Drizzle schema (`events`, `event_observations`, `earthquake_details`, `fire_detections`, `weather_snapshots`, `data_sources`, `ingestion_runs`, `source_health`, `regions`, `daily_aggregates`) & migrations
- `src/components/` — Design system primitives, shell, maps, globe, charts, feedback states

## Core Principles
1. **Observation ≠ Event:** `events` stores canonical event; `event_observations` stores time-series geometries/updates.
2. **URL = Filter Truth:** Query params validated with Zod; shareable links. Zustand used strictly for ephemeral UI state (sidebar collapsed, active map layers, replay playback).
3. **Provider Isolation:** Each provider ingests independently; failures update `source_health` without halting other providers.
