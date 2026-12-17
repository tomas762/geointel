"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Menu, Search, Globe2 } from "lucide-react";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { useUiStore } from "@/stores/ui-store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function Topbar() {
  const tTop = useTranslations("topbar");
  const tBrand = useTranslations("brand");
  const tFresh = useTranslations("freshness");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  const setCommandPaletteOpen = useUiStore((s) => s.setCommandPaletteOpen);
  const setMobileMenuOpen = useUiStore((s) => s.setMobileMenuOpen);

  const [utcTime, setUtcTime] = useState<string>("--:-- UTC");

  useEffect(() => {
    const update = () => {
      const now = new Date();
      const hh = String(now.getUTCHours()).padStart(2, "0");
      const mm = String(now.getUTCMinutes()).padStart(2, "0");
      setUtcTime(`${hh}:${mm} UTC`);
    };
    update();
    const id = setInterval(update, 30_000);
    return () => clearInterval(id);
  }, []);

  function switchLocale(nextLocale: "en" | "pt-PT") {
    router.replace(pathname, { locale: nextLocale });
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-[#1B2A38] bg-[#05090F]/80 px-4 backdrop-blur-md">
      <div className="flex items-center gap-2.5 lg:hidden">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setMobileMenuOpen(true)}
          aria-label={tTop("openMenu")}
        >
          <Menu className="h-5 w-5" />
        </Button>
        <Link href="/" className="flex items-center gap-2 text-[#E7EEF5]">
          <Globe2 className="h-5 w-5 text-[#00D4E8]" />
          <span className="display text-base font-semibold">
            {tBrand("name")}
          </span>
        </Link>
      </div>

      <div className="hidden lg:flex items-center gap-3">
        <Badge tone="neutral">
          <span className="h-1.5 w-1.5 rounded-full bg-[#22C98B]" />
          {tFresh("sourcesOk")}
        </Badge>
        <span className="tabular font-mono text-xs tracking-widest text-[#8C9EAF]">{utcTime}</span>
      </div>

      <div className="flex min-w-0 flex-1 items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => setCommandPaletteOpen(true)}
          className="flex h-9 min-w-0 flex-1 max-w-[180px] sm:max-w-[260px] items-center justify-between gap-2 rounded-[5px] border border-[#1B2A38] bg-[#05090F] px-2.5 sm:px-3 text-xs text-[#8C9EAF] hover:border-[#00D4E8]/60 hover:text-[#E7EEF5] cursor-pointer"
        >
          <span className="flex items-center gap-2 truncate">
            <Search className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{tTop("searchPlaceholder")}</span>
          </span>
          <kbd className="hidden sm:inline-block rounded border border-[#1B2A38] bg-[#101B28] px-1.5 py-0.5 font-mono text-[10px] text-[#8C9EAF]">
            {tTop("shortcut")}
          </kbd>
        </button>

        <div
          role="group"
          aria-label={tTop("language")}
          className="inline-flex rounded-[5px] border border-[#1B2A38] bg-[#05090F] p-0.5"
        >
          <button
            type="button"
            onClick={() => switchLocale("en")}
            className={`rounded-[4px] px-2 py-1 font-mono text-xs cursor-pointer ${
              locale === "en"
                ? "bg-[#101B28] text-[#00D4E8]"
                : "text-[#8C9EAF] hover:text-[#E7EEF5]"
            }`}
          >
            EN
          </button>
          <button
            type="button"
            onClick={() => switchLocale("pt-PT")}
            className={`rounded-[4px] px-2 py-1 font-mono text-xs cursor-pointer ${
              locale === "pt-PT"
                ? "bg-[#101B28] text-[#00D4E8]"
                : "text-[#8C9EAF] hover:text-[#E7EEF5]"
            }`}
          >
            PT
          </button>
        </div>
      </div>
    </header>
  );
}
