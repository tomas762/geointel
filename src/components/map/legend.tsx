"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

export function Legend({ className }: { className?: string }) {
  const t = useTranslations("controls");

  const eqScale = [
    { label: "< 2.5", size: "h-2 w-2", color: "#FFB74D" },
    { label: "2.5 – 4.0", size: "h-2.5 w-2.5", color: "#FF8A24" },
    { label: "4.0 – 5.0", size: "h-3 w-3", color: "#FF6B4A" },
    { label: "5.0 – 6.0", size: "h-3.5 w-3.5", color: "#FF5252" },
    { label: ">= 6.0", size: "h-4 w-4", color: "#E02424" },
  ];

  const fireScale = [
    { label: "< 10 MW", color: "#F59E0B" },
    { label: "10 – 100 MW", color: "#FF8A24" },
    { label: "100 – 500 MW", color: "#EA580C" },
    { label: "> 500 MW", color: "#FF5252" },
  ];

  return (
    <div
      className={cn(
        "rounded-[10px] border border-[#233443] bg-[#0C1520] p-3.5 text-xs",
        className
      )}
    >
      <div className="font-semibold text-[#E7EEF5]">{t("legend")}</div>
      <div className="mt-2.5 space-y-3">
        <div>
          <div className="mb-1.5 text-[11px] font-medium text-[#8C9EAF]">
            {t("earthquakeMag")}
          </div>
          <ul className="space-y-1">
            {eqScale.map((item) => (
              <li key={item.label} className="flex items-center gap-2">
                <span className="flex w-4 items-center justify-center">
                  <span
                    className={cn("rounded-full", item.size)}
                    style={{ backgroundColor: item.color }}
                  />
                </span>
                <span className="font-mono text-[11px] text-[#E7EEF5]">
                  {item.label}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <div className="mb-1.5 text-[11px] font-medium text-[#8C9EAF]">
            {t("wildfireFrp")}
          </div>
          <ul className="space-y-1">
            {fireScale.map((item) => (
              <li key={item.label} className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-[2px]"
                  style={{ backgroundColor: item.color }}
                />
                <span className="font-mono text-[11px] text-[#E7EEF5]">
                  {item.label}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
