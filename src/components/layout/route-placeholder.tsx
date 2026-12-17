import { useTranslations } from "next-intl";
import type { NavTranslationKey } from "./nav-config";

export function RoutePlaceholder({
  titleKey,
  extra,
}: {
  titleKey: NavTranslationKey | "analyticsRegions" | "analyticsTrends";
  extra?: string;
}) {
  const tNav = useTranslations("nav");
  const tRoutes = useTranslations("routes");

  return (
    <section className="rounded-[10px] border border-[#233443] bg-[#0C1520] p-6">
      <h1 className="text-xl font-semibold text-[#E7EEF5]">
        {tNav(titleKey)}
        {extra ? ` — ${extra}` : ""}
      </h1>
      <p className="mt-2 text-sm text-[#8C9EAF]">{tRoutes("phasePlaceholder")}</p>
    </section>
  );
}
