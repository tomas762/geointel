# GeoIntel — Progress Log

## Phase 0–13 (2026-12-17)
- Repo, docs, ADRs, 10 live fixtures, Foundation, Design System + Shell, Data Engine, Landing, Dashboard, 3D Globe (ESRI tiles, 7342 clickable cities, clickable countries, IPMA weather card, uncapped live events + 60s refresh), 2D Map, Event Explorer + Detail, Earthquakes, Wildfires, Volcanoes & Storms, Weather, Analytics, Temporal Replay, Compare.

## Phase 14 — Tools (/search, /saved, /reports, /exports) (2026-12-17)
- Built `parseSearchQuery` (`src/lib/search/parser.ts`), versioned/corruption-safe `localStorage` store (`src/lib/storage/saved.ts`), and CSV (formula-injection safe) / GeoJSON serializers (`src/lib/exports/serializers.ts`).
- Built `GET /api/exports` and `/search`, `/saved`, `/reports` (4-step printable PDF builder), and `/exports`.
- Verified `npm run check` (39/39 unit tests, build green) and Playwright (`tools.spec.ts` 4/4 passed, 0 serious/critical axe violations).


## Phase 15 — System & Docs (/sources, /status, /settings, /about, /methodology, /docs) (2026-12-17)
- Built Zod-validated `UserSettings` storage (`src/lib/storage/settings.ts`) and `formatUptimeOrEmpty` (returns `"No measurements"` when unmeasured, never fake 100%).
- Built `/sources`, `/status` (DB + Redis + calculated `source_health`), `/settings`, `/about`, `/methodology`, and `/docs`.
- Verified `npm run check` (41/41 unit tests, build green) and Playwright (`system-pages.spec.ts` 6/6 passed, 0 serious/critical axe violations).


## Phase 16 — Mobile & Accessibility (2026-12-17)
- Added keyboard skip-to-content link (`#main-content`) in `src/components/layout/app-shell.tsx` and `[data-reduced-motion="true"]` support in `src/app/globals.css`.
- Verified Playwright + `axe-core` (`tests/e2e/mobile-and-a11y.spec.ts`): 3/3 passed — 0 serious/critical axe violations across all 26 routes, zero horizontal overflow across 7 viewports (1920, 1440, 1280, 1024, 768, 390, 320), mobile bottom-nav touch targets >= 44px, and keyboard skip-link focus.


## Phase 17 — Performance & Security (2026-12-17)
- Added security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`, and `Content-Security-Policy`) in `next.config.ts`.
- Audited `src/server/` for `sql.raw`, `dangerouslySetInnerHTML`, secret leakage, and unvalidated external URLs (0 issues; `FIRMS_MAP_KEY` strictly server-side).
- `npm audit --omit=dev` reported 4 vulnerabilities (1 moderate, 3 high: `drizzle-orm`, `next/postcss`, `zod`) requiring major/breaking upgrades; documented for Phase 19 dependency review.
- Measured Landing (`/en`) Web Vitals via Playwright Chromium `PerformanceObserver`: `TTFB 22 ms`, `FCP 148 ms`, `LCP 248 ms`, `CLS 0`.
- Verified `npm run check` (41/41 unit tests, build green) and `tests/e2e/perf-and-security.spec.ts` (3/3 passed).


## Phase 18 — Final QA (2026-12-17)
- Fixed `MapView` URL filter updates to use instant `window.history.replaceState` instead of blocking on `force-dynamic` RSC roundtrips, and serialized Playwright runner (`workers: 1`) to avoid live-provider contention.
- Executed full Playwright E2E suite across all 14 spec files: **35/35 passed** (26 routes axe-core, 7 viewports zero overflow, WebGL fallback, search/filters/replay/compare/exports/reports/weather/wildfires/earthquakes/volcanoes/storms/system-pages/perf-security).
- Executed `npm run check`: `eslint .` (0 errors, 0 warnings), `tsc --noEmit`, `vitest run` (41/41 unit tests across 16 files), `next build` — all green.


## Phase 19 — Deploy & Portfolio Prep (2026-12-17)
- Added `README.md` and `docs/CASE_STUDY.md` documenting architecture, scientific integrity rules, 26 routes, and verified test/Web Vitals metrics.
- Added `vercel.json` (daily cron `/api/internal/ingest`) and `.github/workflows/ingest.yml` (scheduled best-effort ingestion workflow).
- Ready for production deployment once Vercel, Neon/Supabase PostGIS, Upstash Redis, and optional `FIRMS_MAP_KEY` credentials are connected.
- **Production Deployed:** `https://geointel-eta.vercel.app` (GitHub: `https://github.com/tomas762/geointel`).
- **Cloud Stack:** Neon PostgreSQL + PostGIS (10 tables + GiST indexes migrated), Upstash Redis (`REDIS_URL`), Vercel Production (`DATABASE_URL`, `REDIS_URL`, `INGEST_SECRET`).
- **Verified Production Checks:** `GET /api/health` -> `200` (`database: "ok"`, `redis: "ok"`), `POST /api/internal/ingest` -> `200` (`usgs: 222`, `eonet: 74`, `noaa: ok`, `firms: unconfigured`), `GET /en` -> `200`.
