import { useTranslations } from "next-intl";
import { Code2 } from "lucide-react";

const ENDPOINTS = [
  { method: "GET", path: "/api/events", desc: "Paginated, Zod-filtered global events" },
  { method: "GET", path: "/api/events/[id]", desc: "Single event + observations + nearby events" },
  { method: "GET", path: "/api/dashboard?window=24h|7d|30d|90d", desc: "KPIs, hourly buckets, and source health" },
  { method: "GET", path: "/api/live-events?refresh=1", desc: "Live USGS 7d + EONET 60d + NOAA snapshot" },
  { method: "GET", path: "/api/weather?lat=..&lon=..", desc: "Open-Meteo forecast with 15-min Redis cache" },
  { method: "GET", path: "/api/geocode?q=..", desc: "Open-Meteo location search" },
  { method: "GET", path: "/api/exports?format=csv|json|geojson", desc: "Filtered CSV / JSON / GeoJSON download" },
  { method: "GET", path: "/api/sources", desc: "Verified upstream providers and licenses" },
  { method: "GET", path: "/api/health", desc: "Database, Redis, and calculated source_health" },
];

export default function DocsPage() {
  const tNav = useTranslations("nav");

  return (
    <div className="space-y-5 max-w-4xl">
      <div>
        <h1 className="flex items-center gap-2 text-xl font-semibold text-[#E7EEF5]">
          <Code2 className="h-5 w-5 text-[#00D4E8]" />
          {tNav("docs")}
        </h1>
        <p className="text-xs text-[#8C9EAF]">
          Public API endpoints and standard response envelope.
        </p>
      </div>

      <section className="rounded-[10px] border border-[#233443] bg-[#0C1520] p-4 space-y-2">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[#8C9EAF]">
          Response Envelope
        </h2>
        <pre className="overflow-x-auto rounded-[8px] border border-[#233443] bg-[#060B12] p-3 font-mono text-xs text-[#00D4E8]">
{`{
  "data": { ... },
  "meta": { "source": "usgs", "fetchedAt": "ISO-8601", "freshness": "recent|cached|stale|unavailable" },
  "error": null
}`}
        </pre>
      </section>

      <section className="rounded-[10px] border border-[#233443] bg-[#0C1520] p-4">
        <ul className="divide-y divide-[#233443]/70 text-xs">
          {ENDPOINTS.map((ep) => (
            <li key={ep.path} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
              <div className="flex items-center gap-2.5 font-mono">
                <span className="rounded bg-[#00D4E8]/15 px-1.5 py-0.5 text-[#00D4E8]">
                  {ep.method}
                </span>
                <span className="text-[#E7EEF5]">{ep.path}</span>
              </div>
              <span className="text-[#8C9EAF]">{ep.desc}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
