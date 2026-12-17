import { getTranslations } from "next-intl/server";
import {
  Globe2,
  ArrowRight,
  Activity,
  Flame,
  Map,
  BarChart3,
  PlayCircle,
  Database,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import { getDashboardData } from "@/server/services/dashboard";
import { Badge } from "@/components/ui/badge";

export default async function LandingPage() {
  const tBrand = await getTranslations("brand");
  const tNav = await getTranslations("nav");
  const t = await getTranslations("landing");
  const { stats, dbAvailable } = await getDashboardData(24);

  const fmtStat = (n: number) => (dbAvailable ? String(n) : "—");

  const features = [
    { icon: Globe2, title: t("f1Title"), desc: t("f1Desc"), color: "#00D4E8" },
    { icon: Map, title: t("f2Title"), desc: t("f2Desc"), color: "#299BFF" },
    { icon: Activity, title: t("f3Title"), desc: t("f3Desc"), color: "#FF5252" },
    { icon: Flame, title: t("f4Title"), desc: t("f4Desc"), color: "#FF8A24" },
    { icon: BarChart3, title: t("f5Title"), desc: t("f5Desc"), color: "#22C98B" },
    { icon: PlayCircle, title: t("f6Title"), desc: t("f6Desc"), color: "#A855F7" },
  ];

  const sources = [
    { name: "USGS", desc: "Real-time earthquakes & FDSN catalog", license: "Public Domain" },
    { name: "NASA EONET v3", desc: "Wildfires, volcanoes, severe storms", license: "Public Domain" },
    { name: "NASA FIRMS", desc: "VIIRS/MODIS thermal hotspots (MW FRP)", license: "Public Domain" },
    { name: "Open-Meteo", desc: "Forecast, geocoding & historical weather", license: "CC BY 4.0" },
    { name: "NOAA NHC", desc: "Atlantic & E/C Pacific tropical cyclones", license: "Public Domain" },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#060B12] text-[#E7EEF5]">
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#233443] bg-[#0C1520]/95 px-6">
        <div className="flex items-center gap-2.5">
          <Globe2 className="h-6 w-6 text-[#00D4E8]" />
          <span className="text-sm font-semibold tracking-wider uppercase">
            {tBrand("name")}
          </span>
        </div>

        <nav aria-label="Landing navigation" className="hidden md:flex items-center gap-6 text-xs font-medium text-[#8C9EAF]">
          <Link href="/dashboard" className="hover:text-[#E7EEF5]">
            {tNav("overview")}
          </Link>
          <a href="#features" className="hover:text-[#E7EEF5]">
            {t("featuresLink")}
          </a>
          <a href="#sources" className="hover:text-[#E7EEF5]">
            {t("sourcesLink")}
          </a>
          <Link href="/about" className="hover:text-[#E7EEF5]">
            {t("aboutLink")}
          </Link>
        </nav>

        <Link
          href="/dashboard"
          className="inline-flex h-9 items-center gap-2 rounded-[8px] bg-[#00D4E8] px-4 text-xs font-medium text-[#060B12] hover:bg-[#22D3EE]"
        >
          {t("launchCta")}
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-6 py-16 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-7">
            <p className="font-mono text-xs uppercase tracking-widest text-[#00D4E8]">
              {tBrand("subtitle")}
            </p>
            <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              {t("heroTitleLine1")}{" "}
              <span className="text-[#00D4E8]">{t("heroTitleLine2")}</span>
            </h1>
            <p className="mt-4 max-w-xl text-base text-[#8C9EAF]">
              {t("heroDesc")}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/dashboard"
                className="inline-flex h-11 items-center gap-2 rounded-[8px] bg-[#00D4E8] px-6 text-sm font-medium text-[#060B12] hover:bg-[#22D3EE]"
              >
                {t("launchCta")}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#features"
                className="inline-flex h-11 items-center gap-2 rounded-[8px] border border-[#233443] bg-[#121F2C] px-6 text-sm font-medium text-[#E7EEF5] hover:border-[#00D4E8]/60"
              >
                {t("exploreCta")}
              </a>
            </div>

            <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-[10px] border border-[#233443] bg-[#0C1520] p-3">
                <div className="font-mono text-xl font-semibold text-[#E7EEF5]">
                  {fmtStat(stats.totalEvents)}
                </div>
                <div className="mt-0.5 text-xs text-[#8C9EAF]">
                  {t("statActiveEvents")}
                </div>
              </div>
              <div className="rounded-[10px] border border-[#233443] bg-[#0C1520] p-3">
                <div className="font-mono text-xl font-semibold text-[#FF5252]">
                  {fmtStat(stats.countsByType.earthquake)}
                </div>
                <div className="mt-0.5 text-xs text-[#8C9EAF]">
                  {t("statEarthquakes")}
                </div>
              </div>
              <div className="rounded-[10px] border border-[#233443] bg-[#0C1520] p-3">
                <div className="font-mono text-xl font-semibold text-[#FF8A24]">
                  {fmtStat(stats.countsByType.wildfire)}
                </div>
                <div className="mt-0.5 text-xs text-[#8C9EAF]">
                  {t("statWildfires")}
                </div>
              </div>
              <div className="rounded-[10px] border border-[#233443] bg-[#0C1520] p-3">
                <div className="font-mono text-xl font-semibold text-[#299BFF]">
                  {fmtStat(stats.countsByType.storm)}
                </div>
                <div className="mt-0.5 text-xs text-[#8C9EAF]">
                  {t("statStorms")}
                </div>
              </div>
            </div>
          </div>

          {/* Vector Globe Poster */}
          <div className="lg:col-span-5 flex justify-center">
            <div
              aria-hidden="true"
              className="relative flex h-72 w-72 sm:h-80 sm:w-80 items-center justify-center rounded-full border border-[#233443] bg-[#0C1520]"
            >
              <svg viewBox="0 0 200 200" className="h-full w-full p-3">
                <circle cx="100" cy="100" r="90" fill="#060B12" stroke="#233443" strokeWidth="1.5" />
                <ellipse cx="100" cy="100" rx="45" ry="90" fill="none" stroke="#233443" strokeWidth="1" />
                <ellipse cx="100" cy="100" rx="75" ry="90" fill="none" stroke="#233443" strokeWidth="0.75" />
                <line x1="10" y1="100" x2="190" y2="100" stroke="#233443" strokeWidth="1" />
                <line x1="22" y1="60" x2="178" y2="60" stroke="#233443" strokeWidth="0.75" />
                <line x1="22" y1="140" x2="178" y2="140" stroke="#233443" strokeWidth="0.75" />
                <circle cx="66" cy="118" r="10" fill="#FF5252" fillOpacity="0.2" stroke="#FF5252" strokeWidth="1.5" />
                <circle cx="66" cy="118" r="3" fill="#FF5252" />
                <circle cx="128" cy="78" r="8" fill="#FF8A24" fillOpacity="0.2" stroke="#FF8A24" strokeWidth="1.5" />
                <circle cx="128" cy="78" r="3" fill="#FF8A24" />
                <circle cx="142" cy="122" r="9" fill="#299BFF" fillOpacity="0.2" stroke="#299BFF" strokeWidth="1.5" />
                <circle cx="142" cy="122" r="3" fill="#299BFF" />
                <circle cx="105" cy="58" r="7" fill="#A855F7" fillOpacity="0.2" stroke="#A855F7" strokeWidth="1.5" />
                <circle cx="105" cy="58" r="2.5" fill="#A855F7" />
              </svg>
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="border-t border-[#233443] bg-[#0C1520]/50 py-16">
          <div className="mx-auto max-w-6xl px-6">
            <h2 className="text-2xl font-semibold">{t("featuresTitle")}</h2>
            <p className="mt-1.5 text-sm text-[#8C9EAF]">{t("featuresSubtitle")}</p>
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((f) => {
                const Icon = f.icon;
                return (
                  <div
                    key={f.title}
                    className="rounded-[10px] border border-[#233443] bg-[#0C1520] p-5"
                  >
                    <div
                      className="flex h-9 w-9 items-center justify-center rounded-[8px] bg-[#121F2C]"
                      style={{ color: f.color }}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <h3 className="mt-3 text-sm font-semibold text-[#E7EEF5]">
                      {f.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#8C9EAF]">
                      {f.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Data Sources */}
        <section id="sources" className="border-t border-[#233443] py-16">
          <div className="mx-auto max-w-6xl px-6">
            <h2 className="text-2xl font-semibold">{t("sourcesTitle")}</h2>
            <p className="mt-1.5 text-sm text-[#8C9EAF]">{t("sourcesSubtitle")}</p>
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {sources.map((s) => (
                <div
                  key={s.name}
                  className="rounded-[10px] border border-[#233443] bg-[#0C1520] p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Database className="h-4 w-4 text-[#00D4E8]" />
                    <Badge tone="neutral">{s.license}</Badge>
                  </div>
                  <h3 className="mt-3 text-sm font-semibold text-[#E7EEF5]">
                    {s.name}
                  </h3>
                  <p className="mt-1 text-xs text-[#8C9EAF]">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Tech Strip */}
        <section className="border-t border-[#233443] bg-[#0C1520]/50 py-12">
          <div className="mx-auto max-w-6xl px-6 text-center">
            <h2 className="text-lg font-semibold">{t("techTitle")}</h2>
            <p className="mt-1 text-xs text-[#8C9EAF]">{t("techSubtitle")}</p>
            <div className="mt-5 flex flex-wrap justify-center gap-2 font-mono text-xs text-[#8C9EAF]">
              {["Next.js App Router", "TypeScript Strict", "PostgreSQL + PostGIS", "Drizzle ORM", "Redis", "MapLibre GL", "ECharts", "next-intl"].map((tech) => (
                <span
                  key={tech}
                  className="rounded-[6px] border border-[#233443] bg-[#0C1520] px-3 py-1.5"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#233443] bg-[#0C1520] px-6 py-4 text-xs text-[#8C9EAF]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
          <span>{tBrand("name")} — {tBrand("tagline")}</span>
          <span>{tBrand("disclaimer")}</span>
        </div>
      </footer>
    </div>
  );
}
