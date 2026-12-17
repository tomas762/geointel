# GeoIntel — API Contracts

## Standard Response Envelope
```json
{
  "data": {},
  "meta": {
    "source": "usgs|eonet|firms|openmeteo|noaa|mixed",
    "fetchedAt": "2026-12-17T17:00:00Z",
    "freshness": "recent|cached|stale|unavailable",
    "page": 1,
    "pageSize": 50,
    "total": 0
  },
  "error": null
}
```

## Endpoints
- `GET /api/events` — Paginated, filtered events (Zod-validated query params: `type`, `source`, `from`, `to`, `bbox`, `minMag`, `region`, `q`, `sort`, `page`, `pageSize`)
- `GET /api/events/[id]` — Single event + `event_observations` + nearby events (`ST_DWithin`)
- `GET /api/sources` — Data sources metadata, attribution, coverage notes
- `GET /api/health` — Public health + per-provider status, calculated uptime/latency from `source_health`
- `GET /api/analytics` — Aggregations (`daily_aggregates` + PostGIS regional queries)
- `GET /api/weather` — Open-Meteo proxy with 15-min Redis cache & rate limit
- `GET /api/exports` — Streaming CSV (formula-injection safe), JSON, GeoJSON respecting filters
- `POST /api/internal/ingest` — Protected by `Authorization: Bearer <INGEST_SECRET>` (constant-time check)
