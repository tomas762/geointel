import * as React from "react";
import { cn } from "@/lib/utils";

export interface KpiCardProps {
  label: string;
  value: string | number;
  delta?: string;
  deltaTone?: "positive" | "negative" | "neutral";
  icon?: React.ReactNode;
  accentColor?: string;
  className?: string;
}

export function KpiCard({
  label,
  value,
  delta,
  deltaTone = "neutral",
  icon,
  accentColor = "#00D4E8",
  className,
}: KpiCardProps) {
  return (
    <div
      className={cn(
        "rounded-[10px] border border-[#233443] bg-[#0C1520] p-4 transition-colors duration-150 hover:border-[#233443]/90",
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-[#8C9EAF]">{label}</span>
        {icon ? (
          <span
            className="flex h-7 w-7 items-center justify-center rounded-[6px] bg-[#121F2C]"
            style={{ color: accentColor }}
          >
            {icon}
          </span>
        ) : null}
      </div>
      <div className="mt-2 flex items-baseline gap-2">
        <span className="font-mono text-2xl font-semibold tracking-tight text-[#E7EEF5]">
          {value}
        </span>
        {delta ? (
          <span
            className={cn(
              "font-mono text-xs",
              deltaTone === "positive" && "text-[#22C98B]",
              deltaTone === "negative" && "text-[#FF5252]",
              deltaTone === "neutral" && "text-[#8C9EAF]"
            )}
          >
            {delta}
          </span>
        ) : null}
      </div>
    </div>
  );
}
