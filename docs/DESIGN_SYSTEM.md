# GeoIntel — Design System

## Color Tokens (Spec Overrides PNGs)
- **Background:** `#060B12`
- **Surface:** `#0C1520`
- **Elevated:** `#121F2C`
- **Border:** `#233443`
- **Primary Accent:** `#00D4E8`
- **Text Primary:** `#E7EEF5`
- **Text Secondary:** `#8C9EAF`
- **Success:** `#22C98B`

### Hazard Category Accents
- **Earthquakes:** `#FF5252`
- **Wildfires:** `#FF8A24`
- **Volcanoes:** `#A855F7`
- **Storms:** `#299BFF`
- **Weather:** `#22D3EE`

## Typography
- **UI & Headings:** `Inter` (local font via `next/font/google` or bundled)
- **Coordinates / IDs / Timestamps / Metrics:** `IBM Plex Mono`

## Layout & Spacing
- **Grid:** 4 px / 8 px base unit
- **Radius:** 6 px – 10 px
- **Sidebar:** 224 px expanded → 64 px collapsed (desktop)
- **Topbar:** 64 px height (Ctrl+K search, source health pill, UTC clock, locale switcher)
- **Detail Panel:** 320 px – 380 px
- **Transitions:** 150 ms – 250 ms (respect `prefers-reduced-motion`)
- **Touch Targets:** ≥ 44 px × 44 px on mobile/touch

## Prohibited Patterns
- Excessive gradients, general glassmorphism, emojis as icons (use Lucide), oversized cards, decorative elements without function, screenshots as backgrounds.
