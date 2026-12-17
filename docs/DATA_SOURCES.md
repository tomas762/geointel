# GeoIntel — Data Sources, Endpoints & Licenses

Verified via live HTTP requests during Phase 0 (`fixtures/raw/`).

## 1. Verified API Endpoints

| Provider | Endpoint Verified | HTTP Status | Auth | Notes / Coverage |
|---|---|---|---|---|
| **USGS Feeds** | `https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson` | 200 | None | Real-time GeoJSON feed; includes `mag`, `place`, `time`, `tsunami`, `alert`, `mmi`, `sig` |
| **USGS FDSN** | `https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&limit=5` | 200 | None | Historical queries; bounded date windows required for backfill |
| **NASA EONET v3** | `https://eonet.gsfc.nasa.gov/api/v3/events?limit=5`, `/categories`, `/sources` | 200 | None | Multi-geometry events (Point/Polygon); 1 event -> N observations |
| **NASA FIRMS** | `https://firms.modaps.eosdis.nasa.gov/api/area/csv/{MAP_KEY}/...` | Pending key | `FIRMS_MAP_KEY` | Optional; if unconfigured, `/wildfires` runs on EONET + unconfigured banner |
| **Open-Meteo Forecast** | `https://api.open-meteo.com/v1/forecast` | 200 | None | Non-commercial free tier; 15-min Redis cache per location |
| **Open-Meteo Geocoding** | `https://geocoding-api.open-meteo.com/v1/search` | 200 | None | Location search for `/weather`, `/globe`, `/search` |
| **Open-Meteo Archive** | `https://archive-api.open-meteo.com/v1/archive` | 200 | None | Historical weather verification |
| **NOAA NHC** | `https://www.nhc.noaa.gov/CurrentStorms.json` | 200 | None | Active tropical cyclones; **coverage limited to Atlantic & Eastern/Central Pacific** |

## 2. Map Tiles, Imagery & Geodata Licenses

| Asset | Provider | License / Attribution | Usage |
|---|---|---|---|
| **Vector Basemap** | OpenFreeMap (`tiles.openfreemap.org/styles/dark`) | OpenMapTiles / OpenStreetMap contributors (ODbL) | 2D MapLibre basemap (never use `tile.openstreetmap.org`) |
| **Satellite Imagery** | NASA GIBS | Public Domain (NASA EOSDIS) — attribute NASA GIBS | Satellite cloud/imagery layer on 2D map |
| **3D Globe Texture** | NASA Visible Earth (Blue Marble) | Public Domain (NASA) — attribute NASA Visible Earth | Compressed texture for `react-globe.gl` |
| **Country/Region Polygons** | Natural Earth (110m/50m) | Public Domain | `regions` table for reverse-geocoding & regional analytics |
| **USGS / NOAA / EONET / FIRMS** | US Government (USGS / NOAA / NASA) | Public Domain | Attribute respective agency & link to original event URL |
| **Open-Meteo** | Open-Meteo | CC BY 4.0 (non-commercial) | Attribute Open-Meteo |
