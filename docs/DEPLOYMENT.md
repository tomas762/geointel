# GeoIntel — Deployment & Scheduling

## Local Development
- Docker Compose (`postgis/postgis:16-3.4` + `redis:7-alpine`)
- `.env.local` validated at startup via Zod (`DATABASE_URL`, `REDIS_URL`, `INGEST_SECRET`, optional `FIRMS_MAP_KEY`)

## Production (Vercel + Managed Postgres/PostGIS + Upstash Redis)
- **Database:** Neon or Supabase (PostgreSQL + PostGIS enabled) — decision confirmed before Phase 19
- **Cache/Rate Limit:** Upstash Redis
- **Ingestion Scheduling:**
  - **Vercel Hobby limitation:** Vercel Hobby allows only **daily** cron jobs.
  - **Hybrid strategy:**
    1. Vercel Cron (daily) → `POST /api/internal/ingest`
    2. GitHub Actions `schedule` (every 5 min minimum, best-effort) → `POST /api/internal/ingest` with `INGEST_SECRET`
    3. On-demand stale-while-revalidate refresh on read routes when data exceeds TTL (rate-limited)
  - No 60-second SLA is promised; UI always reports real data age.
