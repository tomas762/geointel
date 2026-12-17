"use client";

import { useTranslations } from "next-intl";
import {
  LayoutDashboard,
  Map,
  ListFilter,
  MoreHorizontal,
  Globe2,
} from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import { useUiStore } from "@/stores/ui-store";
import { Drawer, DrawerContent, DrawerTitle } from "@/components/ui/drawer";
import { NAV_ITEMS } from "./nav-config";
import { cn } from "@/lib/utils";

export function MobileNav() {
  const tNav = useTranslations("nav");
  const tBrand = useTranslations("brand");
  const pathname = usePathname();
  const mobileMenuOpen = useUiStore((s) => s.mobileMenuOpen);
  const setMobileMenuOpen = useUiStore((s) => s.setMobileMenuOpen);

  const bottomItems = [
    { href: "/dashboard", label: tNav("overview"), icon: LayoutDashboard },
    { href: "/map", label: tNav("map"), icon: Map },
    { href: "/events", label: tNav("events"), icon: ListFilter },
  ];

  return (
    <>
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-30 flex h-16 items-center justify-around border-t border-[#233443] bg-[#0C1520] px-2 lg:hidden"
      >
        {bottomItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex min-h-[44px] min-w-[56px] flex-col items-center justify-center gap-1 rounded-[8px] px-2 text-[11px]",
                active ? "text-[#00D4E8]" : "text-[#8C9EAF]"
              )}
            >
              <Icon className="h-4 w-4" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="flex min-h-[44px] min-w-[56px] flex-col items-center justify-center gap-1 rounded-[8px] px-2 text-[11px] text-[#8C9EAF] cursor-pointer"
        >
          <MoreHorizontal className="h-4 w-4" />
          <span>{tNav("more")}</span>
        </button>
      </nav>

      <Drawer open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <DrawerContent side="left" className="p-0">
          <DrawerTitle className="flex h-16 items-center gap-2.5 border-b border-[#233443] px-4 text-sm font-semibold tracking-wider uppercase text-[#E7EEF5]">
            <Globe2 className="h-5 w-5 text-[#00D4E8]" />
            {tBrand("name")}
          </DrawerTitle>
          <div className="flex-1 overflow-y-auto p-3 space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    "flex min-h-[44px] items-center gap-3 rounded-[8px] px-3 text-sm",
                    active
                      ? "bg-[#00D4E8]/12 text-[#00D4E8]"
                      : "text-[#8C9EAF] hover:bg-[#121F2C] hover:text-[#E7EEF5]"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{tNav(item.labelKey)}</span>
                </Link>
              );
            })}
          </div>
        </DrawerContent>
      </Drawer>
    </>
  );
}
