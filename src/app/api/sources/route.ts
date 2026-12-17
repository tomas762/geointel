import { apiSuccess } from "@/server/api/envelope";

const VERIFIED_SOURCES = [
  {
    key: "usgs",
    name: "USGS Earthquake Hazards",
    attribution: "U.S. Geological Survey",
    license: "Public Domain",
    coverageNote: "Global seismic catalog (real-time feeds + FDSN historical API)",
    homepageUrl: "https://earthquake.usgs.gov/",
    configured: true,
  },
  {
    key: "eonet",
    name: "NASA EONET v3",
    attribution: "NASA Earth Observatory Natural Event Tracker",
    license: "Public Domain",
    coverageNote: "Global curated natural events (wildfires, volcanoes, severe storms)",
    homepageUrl: "https://eonet.gsfc.nasa.gov/",
    configured: true,
  },
  {
    key: "firms",
    name: "NASA FIRMS",
    attribution: "NASA Fire Information for Resource Management System",
    license: "Public Domain",
    coverageNote: "Near real-time thermal hotspots (VIIRS/MODIS); detections != unique fires",
    homepageUrl: "https://firms.modaps.eosdis.nasa.gov/",
    configured: Boolean(process.env.FIRMS_MAP_KEY?.trim()),
  },
  {
    key: "openmeteo",
    name: "Open-Meteo",
    attribution: "Open-Meteo.com",
    license: "CC BY 4.0 (Non-commercial)",
    coverageNote: "Global weather forecast, geocoding, and historical archive",
    homepageUrl: "https://open-meteo.com/",
    configured: true,
  },
  {
    key: "noaa",
    name: "NOAA National Hurricane Center",
    attribution: "NOAA / NHC",
    license: "Public Domain",
    coverageNote: "Active tropical cyclones in Atlantic & Eastern/Central Pacific basins only",
    homepageUrl: "https://www.nhc.noaa.gov/",
    configured: true,
  },
];

export async function GET() {
  return apiSuccess(VERIFIED_SOURCES, {
    source: "mixed",
    fetchedAt: new Date().toISOString(),
    freshness: "recent",
  });
}
