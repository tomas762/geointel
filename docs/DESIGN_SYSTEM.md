# GeoIntel — Design System v2 "Instrument Panel"

Essence: **precise · instrumented · calm-urgent.** An observatory control room, not a SaaS template.
Signature move: every readout is an instrument — big display numerals, a hazard-coloured tick, a ruler scale, and
panels with registration ticks on two corners that light up cyan on hover.

## Color Tokens
- **Background:** `#05090F` (+ faint cyan light top-left, grain overlay 3.5%)
- **Surface:** `#0A121B` · **Elevated:** `#101B28`
- **Border:** `#1B2A38` · **Border strong:** `#2A4054`
- **Primary Accent:** `#00D4E8` · **Text:** `#E7EEF5` · **Secondary:** `#8C9EAF` · **Tertiary:** `#6F8296`
- **Success:** `#22C98B`

### Hazard accents (unchanged)
Earthquakes `#FF5252` · Wildfires `#FF8A24` · Volcanoes `#A855F7` · Storms `#299BFF` · Weather `#22D3EE`

## Typography
- **Display (h1–h3, numerals):** Bricolage Grotesque, opsz axis, tight tracking (`.display`)
- **UI / body:** Instrument Sans
- **Data / labels / timestamps:** IBM Plex Mono, tabular numerals; section labels use `.eyebrow` (10.5px, +0.14em, caps)
- Canvas charts read real family names through `chartFont()` in `echarts-box.tsx` (CSS vars don't resolve in canvas).

## Shape & depth
- Radius: panels 6px, controls 5px, chips 3–4px. One depth approach: hairline edge + faint top highlight (`.panel`). No drop-shadow stacks.
- Glow is reserved for data (hazard dots, KPI numerals, active nav tick, primary-button hover).

## Motion
- Ease-out `cubic-bezier(.22,1,.36,1)`; 140ms hover, 220ms state, 640ms entrance (`.rise`, stagger via `--i`).
- KPI numbers count up once (900ms). Panels sweep a light on hover. Only transform/opacity animate.
- All motion honours `prefers-reduced-motion` and the in-app reduced-motion setting.
- **No pulsing "live" indicators** unless backed by real freshness data (rule 2 in CLAUDE.md).

## Layout
- 4/8px grid. Sidebar 224→64px, topbar 64px, content gutter 32px on desktop, detail panel 320–380px.
- Landing: headline + real event map in one frame, readout strip, indexed feature list (no icon tiles), source ledger.

## Prohibited
Purple/indigo gradients, gradient text, decorative glassmorphism, icon-tile-above-heading cards, blob radii,
emoji icons, screenshots as backgrounds, fake live badges.
