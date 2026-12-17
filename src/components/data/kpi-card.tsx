"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface KpiCardProps {
  label: string;
  value: string | number;
  delta?: string;
  deltaTone?: "positive" | "negative" | "neutral";
  icon?: React.ReactNode;
  accentColor?: string;
  /** stagger index for the entrance animation */
  index?: number;
  className?: string;
}

/** Counts up to `to` once on mount. Respects reduced motion. */
function useCountUp(to: number, enabled: boolean) {
  const [v, setV] = React.useState(enabled ? 0 : to);
  React.useEffect(() => {
    if (!enabled) {
      setV(to);
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setV(to);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const dur = 900;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / dur);
      setV(Math.round(to * (1 - Math.pow(1 - p, 4))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, enabled]);
  return v;
}

export function KpiCard({
  label,
  value,
  delta,
  deltaTone = "neutral",
  icon,
  accentColor = "#00D4E8",
  index = 0,
  className,
}: KpiCardProps) {
  const numeric = typeof value === "number" && Number.isFinite(value);
  const shown = useCountUp(numeric ? (value as number) : 0, numeric);

  return (
    <div
      className={cn("panel rise group overflow-hidden p-4 pb-3", className)}
      style={{ "--i": index } as React.CSSProperties}
    >
      <span className="sweep" aria-hidden="true" />
      <div className="flex items-center justify-between gap-2">
        <span className="eyebrow">{label}</span>
        {icon ? (
          <span
            className="flex h-5 w-5 items-center justify-center opacity-80 transition-opacity group-hover:opacity-100"
            style={{ color: accentColor }}
          >
            {icon}
          </span>
        ) : null}
      </div>
      <div className="mt-3 flex items-baseline gap-2.5">
        <span
          className="display tabular text-[44px] leading-none font-semibold text-[#E7EEF5]"
          style={{ textShadow: `0 0 28px ${accentColor}33` }}
        >
          {numeric ? shown.toLocaleString("en-US") : value}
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
      <div className="mt-3 flex items-center gap-2">
        <span
          className="h-[2px] w-6 rounded-full"
          style={{ background: accentColor, boxShadow: `0 0 10px ${accentColor}` }}
        />
        <span className="ruler flex-1" />
      </div>
    </div>
  );
}
