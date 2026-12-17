# GeoIntel — Testing Strategy

## Tooling
- **Unit & Integration:** Vitest (normalizers with real fixtures, Drizzle repositories against real PostGIS, ReplayEngine, CSV/GeoJSON serializers, Zod schemas)
- **E2E & Visual:** Playwright (7 viewports: 1920, 1440, 1280, 1024, 768, 390, 320; user flows; offline/WebGL-disabled/unconfigured-FIRMS states)
- **Accessibility:** `@axe-core/playwright` (zero serious/critical violations across all 26 routes)

## Phase Gate Command
```bash
npm run lint && npm run typecheck && npm test && npm run build
```
All commands must be executed and pass before marking any phase complete.
