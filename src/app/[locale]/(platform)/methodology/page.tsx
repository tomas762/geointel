import { useTranslations } from "next-intl";
import { BookOpen } from "lucide-react";

export default function MethodologyPage() {
  const tNav = useTranslations("nav");

  const rules = [
    {
      title: "1. Observation ≠ Event",
      body: "Multi-geometry events (such as NASA EONET severe storms with 20+ track points) are stored as 1 canonical event row and N chronological event_observations rows.",
    },
    {
      title: "2. Thermal Detections ≠ Unique Wildfires",
      body: "NASA FIRMS VIIRS/MODIS hotspots represent thermal anomalies per satellite overpass, not unique wildfire incidents or burned-area perimeters.",
    },
    {
      title: "3. No Fabricated Metrics",
      body: "MMI, tsunami flags, and PAGER alerts are shown only when explicitly provided by USGS. Unverified burned area (ha), risk scores, and fixed uptime claims are omitted.",
    },
    {
      title: "4. Truthful Freshness & Coverage",
      body: "Every API response and UI badge reports actual fetch age and origin (recent, cached, stale, unavailable). NOAA NHC storm coverage is limited to Atlantic & Eastern/Central Pacific basins.",
    },
  ];

  return (
    <div className="space-y-5 max-w-4xl">
      <div>
        <h1 className="flex items-center gap-2 text-xl font-semibold text-[#E7EEF5]">
          <BookOpen className="h-5 w-5 text-[#00D4E8]" />
          {tNav("methodology")}
        </h1>
        <p className="text-xs text-[#8C9EAF]">
          Scientific integrity, data normalization, and aggregation principles.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {rules.map((r) => (
          <section
            key={r.title}
            className="rounded-[10px] border border-[#233443] bg-[#0C1520] p-4 space-y-2"
          >
            <h2 className="text-sm font-semibold text-[#E7EEF5]">{r.title}</h2>
            <p className="text-xs leading-relaxed text-[#8C9EAF]">{r.body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
