"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";
import { CommandPalette } from "./command-palette";
import { Breadcrumbs } from "./breadcrumbs";
import { MobileNav } from "./mobile-nav";

export function AppShell({ children }: { children: React.ReactNode }) {
  const tBrand = useTranslations("brand");

  return (
    <div className="flex min-h-screen bg-[#05090F] text-[#E7EEF5]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-[5px] focus:bg-[#00D4E8] focus:px-3 focus:py-2 focus:text-xs focus:font-semibold focus:text-[#05090F]"
      >
        Skip to content
      </a>
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main id="main-content" className="flex-1 px-4 py-5 pb-24 lg:px-8 lg:py-7 lg:pb-8">
          <Breadcrumbs />
          {children}
        </main>
        <footer className="hidden lg:flex items-center justify-between border-t border-[#1B2A38] bg-[#05090F]/70 px-6 py-3 font-mono text-[10.5px] tracking-wide text-[#6F8296]">
          <span>{tBrand("name")} — {tBrand("tagline")}</span>
          <span>{tBrand("disclaimer")}</span>
        </footer>
      </div>
      <MobileNav />
      <CommandPalette />
    </div>
  );
}
