import { useTranslations } from "next-intl";
import { Info } from "lucide-react";

export default function AboutPage() {
  const tNav = useTranslations("nav");
  const tBrand = useTranslations("brand");

  return (
    <div className="space-y-5 max-w-3xl">
      <div>
        <h1 className="flex items-center gap-2 text-xl font-semibold text-[#E7EEF5]">
          <Info className="h-5 w-5 text-[#00D4E8]" />
          {tNav("about")}
        </h1>
        <p className="text-xs text-[#8C9EAF]">{tBrand("tagline")}</p>
      </div>

      <section className="rounded-[10px] border border-[#233443] bg-[#0C1520] p-5 space-y-3 text-sm text-[#8C9EAF]">
        <p className="text-[#E7EEF5]">
          GeoIntel is an open, public geospatial intelligence platform aggregating real-time natural hazard feeds and meteorological observations without registration or paywalls.
        </p>
        <p>
          Built with Next.js App Router, TypeScript strict, PostgreSQL/PostGIS, Drizzle ORM, Redis, MapLibre GL, Three.js (`react-globe.gl`), Apache ECharts, and `next-intl` (EN + PT-PT).
        </p>
        <div className="rounded-[8px] border border-[#FF8A24]/40 bg-[#FF8A24]/10 p-3 text-xs text-[#E7EEF5]">
          {tBrand("disclaimer")}
        </div>
      </section>
    </div>
  );
}
