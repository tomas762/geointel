"use client";

import { useTranslations } from "next-intl";
import { ChevronLeft, ChevronRight, Globe2 } from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import { useUiStore } from "@/stores/ui-store";
import { NAV_ITEMS } from "./nav-config";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const tNav = useTranslations("nav");
  const tTop = useTranslations("topbar");
  const tBrand = useTranslations("brand");
  const pathname = usePathname();
  const collapsed = useUiStore((s) => s.sidebarCollapsed);
  const toggleSidebar = useUiStore((s) => s.toggleSidebar);

  return (
    <aside
      aria-label="Primary navigation"
      className={cn(
        "hidden lg:flex flex-col shrink-0 border-r border-[#233443] bg-[#0C1520] transition-[width] duration-200",
        collapsed ? "w-16" : "w-56"
      )}
    >
      <div className="flex h-16 items-center justify-between border-b border-[#233443] px-3.5">
        <Link
          href="/"
          className="flex items-center gap-2.5 overflow-hidden text-[#E7EEF5] hover:text-[#00D4E8]"
        >
          <Globe2 className="h-6 w-6 shrink-0 text-[#00D4E8]" />
          {!collapsed ? (
            <span className="truncate text-sm font-semibold tracking-wider uppercase">
              {tBrand("name")}
            </span>
          ) : null}
        </Link>
        <button
          type="button"
          onClick={toggleSidebar}
          aria-label={collapsed ? tTop("expandSidebar") : tTop("collapseSidebar")}
          className="rounded-[6px] p-1.5 text-[#8C9EAF] hover:bg-[#121F2C] hover:text-[#E7EEF5] cursor-pointer"
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-2 py-3 space-y-0.5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`));
          return (
            <Link
              key={item.href}
              href={item.href}
              title={collapsed ? tNav(item.labelKey) : undefined}
              className={cn(
                "flex items-center gap-3 rounded-[8px] px-2.5 py-2 text-xs font-medium transition-colors duration-150",
                active
                  ? "bg-[#00D4E8]/12 text-[#00D4E8]"
                  : "text-[#8C9EAF] hover:bg-[#121F2C] hover:text-[#E7EEF5]",
                collapsed && "justify-center px-0"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {!collapsed ? (
                <span className="truncate">{tNav(item.labelKey)}</span>
              ) : null}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
