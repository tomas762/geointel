import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?:
    | "neutral"
    | "primary"
    | "success"
    | "earthquake"
    | "wildfire"
    | "volcano"
    | "storm"
    | "weather"
    | "stale";
}

const toneClasses: Record<NonNullable<BadgeProps["tone"]>, string> = {
  neutral: "bg-[#121F2C] text-[#8C9EAF] border-[#233443]",
  primary: "bg-[#00D4E8]/15 text-[#00D4E8] border-[#00D4E8]/40",
  success: "bg-[#22C98B]/15 text-[#22C98B] border-[#22C98B]/40",
  earthquake: "bg-[#FF5252]/15 text-[#FF5252] border-[#FF5252]/40",
  wildfire: "bg-[#FF8A24]/15 text-[#FF8A24] border-[#FF8A24]/40",
  volcano: "bg-[#A855F7]/15 text-[#D8B4FE] border-[#A855F7]/40",
  storm: "bg-[#299BFF]/15 text-[#299BFF] border-[#299BFF]/40",
  weather: "bg-[#22D3EE]/15 text-[#22D3EE] border-[#22D3EE]/40",
  stale: "bg-[#FF8A24]/15 text-[#FF8A24] border-[#FF8A24]/40",
};

export function Badge({ className, tone = "neutral", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-[6px] border px-2 py-0.5 font-mono text-xs font-medium",
        toneClasses[tone],
        className
      )}
      {...props}
    />
  );
}
