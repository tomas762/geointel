# GeoIntel — Project Instructions

## Overview
GeoIntel ("The world. In real time.") is a public geospatial intelligence platform with 26 routes (EN + PT-PT) backed by real data from USGS, NASA EONET, NASA FIRMS (optional), Open-Meteo, and NOAA NHC.

## Stack
- **Framework:** Next.js App Router, TypeScript (`strict: true`), Tailwind CSS, Radix UI, Motion, Lucide React
- **Maps & Viz:** `react-globe.gl` / Three.js, MapLibre GL JS (OpenFreeMap tiles), Turf.js, Apache ECharts
- **State & Data:** TanStack Query / Table / Virtual, Zustand (UI state only; URL = filter source of truth), Zod
- **Backend & Storage:** Drizzle ORM + PostgreSQL + PostGIS, Redis (cache + rate-limit), `next-intl` (EN + PT-PT)
- **QA:** Vitest, Playwright, `@axe-core/playwright`

## Non-Negotiable Rules
1. **Scientific integrity:** Never invent metrics, percentages, burned area, tsunami risk, MMI, or uptime. Only display fields actually returned by providers.
2. **Truthful freshness:** Never show fake "Live" badges. Every dataset shows age + origin (`recent` / `cached` / `stale` / `unavailable`).
3. **Provider isolation:** One failing provider must never break another or crash ingestion/UI.
4. **Observation != Event:** Multi-geometry events (e.g. EONET) map to 1 `events` row + N `event_observations` rows.
5. **Security:** Secrets (`FIRMS_MAP_KEY`, `INGEST_SECRET`) server-only. Allowlist external hosts (no SSRF), parameterized SQL/Drizzle only, sanitize external text, constant-time secret comparison.
6. **UI tokens:** see `docs/DESIGN_SYSTEM.md` (v2 "Instrument Panel"): bg `#05090F`, surface `#0A121B`, elevated `#101B28`, border `#1B2A38`, primary `#00D4E8`. Fonts: Bricolage Grotesque (display), Instrument Sans (body), IBM Plex Mono (data). No audio, no emoji icons, no decorative glassmorphism, no fake "live" pulses.
7. **i18n:** Zero hardcoded user-facing strings; all keys in `next-intl` (`en`, `pt-PT`) from day 1.

## Definition of Done (Every Phase)
`npm run lint && npm run typecheck && npm test && npm run build` passing + visual inspection against `docs/references/` + `memoria.md` updated.
