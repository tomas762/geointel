import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export default function NotFoundPage() {
  const t = useTranslations("states");

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#05090F] px-6 text-center text-[#E7EEF5]">
      <div className="font-mono text-6xl font-bold tracking-tight text-[#00D4E8]">
        404
      </div>
      <h1 className="mt-3 display text-[30px] leading-tight font-semibold">{t("notFoundTitle")}</h1>
      <p className="mt-1.5 max-w-md text-sm text-[#8C9EAF]">
        {t("notFoundDesc")}
      </p>
      <Link
        href="/dashboard"
        className="mt-6 inline-flex h-10 items-center rounded-[5px] bg-[#00D4E8] px-5 text-sm font-medium text-[#05090F] hover:bg-[#22D3EE]"
      >
        {t("goDashboard")}
      </Link>
    </main>
  );
}
