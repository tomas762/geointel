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
    <section className="panel p-6">
      <h1 className="display text-[30px] leading-tight font-semibold text-[#E7EEF5]">
        {tNav(titleKey)}
        {extra ? ` — ${extra}` : ""}
      </h1>
      <p className="mt-2 text-sm text-[#8C9EAF]">{tRoutes("phasePlaceholder")}</p>
    </section>
  );
}
