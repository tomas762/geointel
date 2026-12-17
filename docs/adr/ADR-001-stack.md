# ADR-001: Core Technology Stack

- **Status:** Accepted
- **Date:** 2026-12-17

## Decision
Use Next.js App Router + TypeScript (strict) + Tailwind CSS + Radix UI + Motion + Lucide + `react-globe.gl`/Three.js + MapLibre GL JS + Turf.js + ECharts + TanStack (Query, Table, Virtual) + Zustand + Zod + Drizzle ORM + PostgreSQL/PostGIS + Redis + `next-intl` + Vitest + Playwright + `@axe-core/playwright`.

## Rationale
- Full-stack TypeScript with strict Zod validation at API and provider boundaries.
- PostGIS enables native spatial indexing (GiST), `ST_DWithin` nearby queries, and Natural Earth polygon containment.
- MapLibre + OpenFreeMap avoids proprietary map keys and OSM tile server abuse.
- TanStack Virtual + Table handles large event lists smoothly; URL search params keep filters shareable.
