# ADR-002: Ingestion & Scheduling Strategy

- **Status:** Accepted
- **Date:** 2026-12-17

## Context
Vercel Hobby tier restricts Cron Jobs to once per day, whereas geospatial hazard feeds (USGS, EONET, FIRMS, NOAA) update every few minutes.

## Decision
Combine three mechanisms:
1. **Vercel Cron (daily):** Baseline scheduled trigger to `POST /api/internal/ingest`.
2. **GitHub Actions `schedule` (every 5 min minimum, best-effort):** Authenticated `POST /api/internal/ingest` using `INGEST_SECRET`.
3. **On-demand stale-while-revalidate (SWR):** Read routes trigger background/rate-limited refresh if cached provider data exceeds its freshness threshold.

## Consequences
- No false 60-second real-time SLA is claimed in the UI or docs.
- Every API response and UI badge reports actual `fetchedAt` and `freshness` (`recent` / `cached` / `stale` / `unavailable`).
- Ingestion is idempotent via `UNIQUE(source, external_id)` and isolates failures per provider.
