import { useTranslations } from "next-intl";
import { Database, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const SOURCES = [
  {
    name: "USGS Earthquake Hazards",
    license: "Public Domain",
    coverage: "Global real-time feeds (all_day / all_week) & FDSN historical catalog",
    url: "https://earthquake.usgs.gov/",
    configured: true,
  },
  {
    name: "NASA EONET v3",
    license: "Public Domain",
    coverage: "Global curated natural events (wildfires, volcanoes, severe storms)",
    url: "https://eonet.gsfc.nasa.gov/",
    configured: true,
  },
  {
    name: "NASA FIRMS",
    license: "Public Domain",
    coverage: "VIIRS / MODIS thermal hotspots (requires FIRMS_MAP_KEY)",
    url: "https://firms.modaps.eosdis.nasa.gov/",
    configured: Boolean(process.env.FIRMS_MAP_KEY?.trim()),
  },
  {
    name: "Open-Meteo",
    license: "CC BY 4.0 (Non-commercial)",
    coverage: "Global weather forecast, geocoding, and historical archive",
    url: "https://open-meteo.com/",
    configured: true,
  },
  {
    name: "NOAA National Hurricane Center",
    license: "Public Domain",
    coverage: "Active tropical cyclones in Atlantic & Eastern/Central Pacific only",
    url: "https://www.nhc.noaa.gov/",
    configured: true,
  },
  {
    name: "OpenFreeMap / Natural Earth / NASA Visible Earth",
    license: "ODbL / Public Domain",
    coverage: "2D vector basemap, country & 7,342 city polygons, Blue Marble texture",
    url: "https://openfreemap.org/",
    configured: true,
  },
];

export default function SourcesPage() {
  const tNav = useTranslations("nav");

  return (
    <div className="space-y-5 max-w-5xl">
      <div>
        <h1 className="flex items-center gap-2 text-xl font-semibold text-[#E7EEF5]">
          <Database className="h-5 w-5 text-[#00D4E8]" />
          {tNav("sources")}
        </h1>
        <p className="text-xs text-[#8C9EAF]">
          Integrated data providers, explicit coverage limits, and open licenses.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {SOURCES.map((s) => (
          <div
            key={s.name}
            className="rounded-[10px] border border-[#233443] bg-[#0C1520] p-4 space-y-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-[#E7EEF5]">{s.name}</h2>
              <Badge tone={s.configured ? "success" : "stale"}>
                {s.configured ? "Configured" : "Unconfigured"}
              </Badge>
            </div>
            <p className="text-xs text-[#8C9EAF]">{s.coverage}</p>
            <div className="flex items-center justify-between pt-1 text-xs">
              <Badge tone="neutral">{s.license}</Badge>
              <a
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#00D4E8] hover:underline"
              >
                Website
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
