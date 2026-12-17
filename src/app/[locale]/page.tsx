import { getTranslations } from "next-intl/server";
import { Globe2, ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { getDashboardData } from "@/server/services/dashboard";
import { LAND_PATH } from "@/lib/geo/land-path";

const HAZARD_COLOR: Record<string, string> = {
  earthquake: "#FF5252",
  wildfire: "#FF8A24",
  volcano: "#A855F7",
  storm: "#299BFF",
};

function project(lon: number, lat: number) {
  return { x: ((lon + 180) / 360) * 720, y: ((90 - lat) / 180) * 320 };
}

export default async function LandingPage() {
  const tBrand = await getTranslations("brand");
  const tNav = await getTranslations("nav");
  const t = await getTranslations("landing");
  const { stats, dbAvailable } = await getDashboardData(24);

  // dbAvailable is false when the live-provider fallback served the snapshot; those counts are still real.
  const hasData = dbAvailable || stats.totalEvents > 0;
  const fmtStat = (n: number) => (hasData ? n.toLocaleString("en-US") : "—");

  const readouts = [
    { label: t("statActiveEvents"), value: fmtStat(stats.totalEvents), color: "#00D4E8" },
    { label: t("statEarthquakes"), value: fmtStat(stats.countsByType.earthquake), color: "#FF5252" },
    { label: t("statWildfires"), value: fmtStat(stats.countsByType.wildfire), color: "#FF8A24" },
    { label: t("statStorms"), value: fmtStat(stats.countsByType.storm), color: "#299BFF" },
  ];

  const features = [
    { title: t("f1Title"), desc: t("f1Desc"), color: "#00D4E8" },
    { title: t("f2Title"), desc: t("f2Desc"), color: "#299BFF" },
    { title: t("f3Title"), desc: t("f3Desc"), color: "#FF5252" },
    { title: t("f4Title"), desc: t("f4Desc"), color: "#FF8A24" },
    { title: t("f5Title"), desc: t("f5Desc"), color: "#22C98B" },
    { title: t("f6Title"), desc: t("f6Desc"), color: "#A855F7" },
  ];

  const sources = [
    { name: "USGS", desc: "Real-time earthquakes & FDSN catalog", license: "Public Domain" },
    { name: "NASA EONET v3", desc: "Wildfires, volcanoes, severe storms", license: "Public Domain" },
    { name: "NASA FIRMS", desc: "VIIRS/MODIS thermal hotspots (MW FRP)", license: "Public Domain" },
    { name: "Open-Meteo", desc: "Forecast, geocoding & historical weather", license: "CC BY 4.0" },
    { name: "NOAA NHC", desc: "Atlantic & E/C Pacific tropical cyclones", license: "Public Domain" },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#05090F] text-[#E7EEF5]">
      <header className="sticky top-0 z-30 border-b border-[#1B2A38] bg-[#05090F]/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#00D4E8]/50 text-[#00D4E8] shadow-[0_0_18px_-4px_#00D4E8]">
              <Globe2 className="h-4 w-4" />
            </span>
            <span className="display text-lg font-semibold">{tBrand("name")}</span>
          </div>

          <nav
            aria-label="Landing navigation"
            className="hidden items-center gap-8 font-mono text-[11px] uppercase tracking-[0.14em] text-[#8C9EAF] md:flex"
          >
            <Link href="/dashboard" className="transition-colors hover:text-[#E7EEF5]">
              {tNav("overview")}
            </Link>
            <a href="#features" className="transition-colors hover:text-[#E7EEF5]">
              {t("featuresLink")}
            </a>
            <a href="#sources" className="transition-colors hover:text-[#E7EEF5]">
              {t("sourcesLink")}
            </a>
            <Link href="/about" className="transition-colors hover:text-[#E7EEF5]">
              {t("aboutLink")}
            </Link>
          </nav>

          <Link
            href="/dashboard"
            className="inline-flex h-9 items-center gap-2 rounded-[5px] border border-[#00D4E8] bg-[#00D4E8] px-4 text-xs font-semibold text-[#05090F] transition-[background-color,box-shadow] duration-150 hover:bg-[#3BE3F3] hover:shadow-[0_0_24px_-4px_rgba(0,212,232,0.7)]"
          >
            {t("launchCta")}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero: the headline and the real map share one frame */}
        <section className="relative mx-auto max-w-7xl px-6 pb-10 pt-14 lg:pt-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-6">
            <div className="rise relative z-10 lg:col-span-5 lg:pt-6">
              <p className="eyebrow text-[#00D4E8]">{tBrand("subtitle")}</p>
              <h1 className="display mt-4 text-[52px] leading-[0.95] font-semibold sm:text-[68px] lg:text-[78px]">
                {t("heroTitleLine1")}
                <br />
                <span className="text-[#00D4E8]">{t("heroTitleLine2")}</span>
              </h1>
              <p className="mt-6 max-w-md text-[15px] leading-relaxed text-[#8C9EAF]">
                {t("heroDesc")}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/dashboard"
                  className="inline-flex h-11 items-center gap-2 rounded-[5px] border border-[#00D4E8] bg-[#00D4E8] px-6 text-sm font-semibold text-[#05090F] transition-[background-color,box-shadow] duration-150 hover:bg-[#3BE3F3] hover:shadow-[0_0_28px_-4px_rgba(0,212,232,0.7)]"
                >
                  {t("launchCta")}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="#features"
                  className="inline-flex h-11 items-center gap-2 rounded-[5px] border border-[#2A4054] px-6 text-sm font-medium text-[#E7EEF5] transition-colors hover:border-[#00D4E8]/60 hover:bg-[#101B28]"
                >
                  {t("exploreCta")}
                </a>
              </div>
            </div>

            <div className="rise lg:col-span-7" style={{ ["--i" as string]: 2 }}>
              <div className="panel overflow-hidden">
                <svg
                  viewBox="0 0 720 320"
                  className="block w-full bg-[radial-gradient(ellipse_at_50%_40%,#0C1B2B,#05090F_78%)]"
                  role="img"
                  aria-label={t("statActiveEvents")}
                >
                  <defs>
                    <filter id="lg" x="-100%" y="-100%" width="300%" height="300%">
                      <feGaussianBlur stdDeviation="2" />
                    </filter>
                  </defs>
                  {[-120, -60, 0, 60, 120].map((lon) => {
                    const { x } = project(lon, 0);
                    return <line key={lon} x1={x} y1={0} x2={x} y2={320} stroke="#1B2A38" strokeWidth="0.5" strokeDasharray="2 4" />;
                  })}
                  {[-60, -30, 0, 30, 60].map((lat) => {
                    const { y } = project(0, lat);
                    return <line key={lat} x1={0} y1={y} x2={720} y2={y} stroke="#1B2A38" strokeWidth="0.5" strokeDasharray="2 4" />;
                  })}
                  <path d={LAND_PATH} fill="#0F1D2B" stroke="#24394D" strokeWidth="0.5" />
                  {stats.mapPoints.map((pt) => {
                    const { x, y } = project(pt.lon, pt.lat);
                    const color = HAZARD_COLOR[pt.eventType] ?? "#8C9EAF";
                    const r = pt.mag && pt.mag >= 5 ? 3.4 : 1.8;
                    return (
                      <g key={pt.id}>
                        <circle cx={x} cy={y} r={r * 1.7} fill={color} fillOpacity={0.4} filter="url(#lg)" />
                        <circle cx={x} cy={y} r={r} fill={color} />
                      </g>
                    );
                  })}
                </svg>
                <div className="flex items-center justify-between border-t border-[#1B2A38] px-4 py-2.5 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#6F8296]">
                  <span>{tBrand("tagline")}</span>
                  <span>24h · USGS · EONET · NOAA</span>
                </div>
              </div>
            </div>
          </div>

          {/* Readouts */}
          <div className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-[6px] border border-[#1B2A38] bg-[#1B2A38] lg:grid-cols-4">
            {readouts.map((r, i) => (
              <div key={r.label} className="rise bg-[#0A121B] px-5 py-5" style={{ ["--i" as string]: i + 3 }}>
                <div className="eyebrow">{r.label}</div>
                <div
                  className="display tabular mt-2 text-5xl leading-none font-semibold"
                  style={{ color: r.color, textShadow: `0 0 30px ${r.color}40` }}
                >
                  {r.value}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Features: an indexed list, no icon tiles */}
        <section id="features" className="border-t border-[#1B2A38] py-20">
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-6 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="eyebrow text-[#00D4E8]">{t("featuresLink")}</p>
              <h2 className="display mt-3 text-4xl leading-[1.02] font-semibold">
                {t("featuresTitle")}
              </h2>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#8C9EAF]">
                {t("featuresSubtitle")}
              </p>
            </div>
            <ol className="lg:col-span-8">
              {features.map((f, i) => (
                <li
                  key={f.title}
                  className="group grid grid-cols-[3.25rem_1fr] gap-x-4 border-t border-[#1B2A38] py-5 transition-colors first:border-t-0 first:pt-0 hover:bg-[#00D4E8]/[0.03] sm:grid-cols-[3.25rem_14rem_1fr]"
                >
                  <span
                    className="display tabular text-2xl font-semibold"
                    style={{ color: f.color }}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="display text-lg font-semibold transition-transform duration-200 group-hover:translate-x-1">
                    {f.title}
                  </h3>
                  <p className="col-span-2 mt-1.5 text-sm leading-relaxed text-[#8C9EAF] sm:col-span-1 sm:mt-0.5">
                    {f.desc}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Sources: provenance as a ledger */}
        <section id="sources" className="border-t border-[#1B2A38] bg-[#070D14] py-20">
          <div className="mx-auto max-w-7xl px-6">
            <p className="eyebrow text-[#00D4E8]">{t("sourcesLink")}</p>
            <h2 className="display mt-3 text-4xl leading-[1.02] font-semibold">
              {t("sourcesTitle")}
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#8C9EAF]">
              {t("sourcesSubtitle")}
            </p>
            <ul className="mt-10 border-t border-[#2A4054]">
              {sources.map((s) => (
                <li
                  key={s.name}
                  className="grid grid-cols-1 items-baseline gap-1 border-b border-[#1B2A38] py-4 transition-colors hover:bg-[#00D4E8]/[0.03] sm:grid-cols-[14rem_1fr_9rem] sm:gap-4"
                >
                  <span className="display text-lg font-semibold">{s.name}</span>
                  <span className="text-sm text-[#8C9EAF]">{s.desc}</span>
                  <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#6F8296] sm:text-right">
                    {s.license}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#1B2A38] px-6 py-6">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 font-mono text-[10.5px] tracking-wide text-[#6F8296]">
          <span>
            {tBrand("name")} — {tBrand("tagline")}
          </span>
          <span>{tBrand("disclaimer")}</span>
        </div>
      </footer>
    </div>
  );
}
