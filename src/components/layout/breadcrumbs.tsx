"use client";

import { ChevronRight, Home } from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";

export function Breadcrumbs() {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);

  if (segments.length === 0) return null;

  return (
    <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1.5 text-xs text-[#8C9EAF]">
      <Link href="/dashboard" className="hover:text-[#E7EEF5]" aria-label="Home">
        <Home className="h-3.5 w-3.5" />
      </Link>
      {segments.map((seg, idx) => {
        const href = "/" + segments.slice(0, idx + 1).join("/");
        const isLast = idx === segments.length - 1;
        return (
          <span key={href} className="flex items-center gap-1.5">
            <ChevronRight className="h-3 w-3 text-[#1B2A38]" />
            {isLast ? (
              <span className="font-medium text-[#E7EEF5] capitalize">{seg}</span>
            ) : (
              <Link href={href} className="hover:text-[#E7EEF5] capitalize">
                {seg}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}
