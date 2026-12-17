import * as React from "react";
import { cn } from "@/lib/utils";

export interface ChartContainerProps {
  title: string;
  subtitle?: string;
  coverageNote?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export function ChartContainer({
  title,
  subtitle,
  coverageNote,
  actions,
  children,
  className,
}: ChartContainerProps) {
  return (
    <section
      className={cn(
        "rounded-[10px] border border-[#233443] bg-[#0C1520] p-4",
        className
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-[#E7EEF5]">{title}</h3>
          {subtitle ? (
            <p className="mt-0.5 text-xs text-[#8C9EAF]">{subtitle}</p>
          ) : null}
        </div>
        {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
      </div>
      <div className="mt-3">{children}</div>
      {coverageNote ? (
        <p className="mt-2.5 border-t border-[#233443]/60 pt-2 font-mono text-[11px] text-[#8C9EAF]">
          {coverageNote}
        </p>
      ) : null}
    </section>
  );
}
