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
    <section className={cn("panel p-4", className)}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="display text-[15px] font-semibold text-[#E7EEF5]">{title}</h3>
          {subtitle ? <p className="eyebrow mt-1">{subtitle}</p> : null}
        </div>
        {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
      </div>
      <div className="mt-3.5">{children}</div>
      {coverageNote ? (
        <p className="mt-3 border-t border-dashed border-[#1B2A38] pt-2.5 font-mono text-[10.5px] leading-relaxed tracking-wide text-[#6F8296]">
          {coverageNote}
        </p>
      ) : null}
    </section>
  );
}
