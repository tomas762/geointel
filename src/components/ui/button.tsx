import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg" | "icon";
}

const variantClasses: Record<NonNullable<ButtonProps["variant"]>, string> = {
  primary:
    "bg-[#00D4E8] text-[#060B12] hover:bg-[#22D3EE] font-medium border border-transparent",
  secondary:
    "bg-[#121F2C] text-[#E7EEF5] border border-[#233443] hover:border-[#00D4E8]/60 hover:bg-[#162636]",
  ghost:
    "bg-transparent text-[#8C9EAF] hover:text-[#E7EEF5] hover:bg-[#121F2C] border border-transparent",
  danger:
    "bg-[#FF5252]/15 text-[#FF5252] border border-[#FF5252]/40 hover:bg-[#FF5252]/25",
};

const sizeClasses: Record<NonNullable<ButtonProps["size"]>, string> = {
  sm: "h-8 px-3 text-xs rounded-[6px]",
  md: "h-9 px-4 text-sm rounded-[8px]",
  lg: "h-11 px-5 text-sm rounded-[8px]",
  icon: "h-10 w-10 min-h-[44px] min-w-[44px] md:min-h-[36px] md:min-w-[36px] md:h-9 md:w-9 rounded-[8px] justify-center",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "secondary", size = "md", ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center gap-2 whitespace-nowrap transition-colors duration-150 disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
          variantClasses[variant],
          sizeClasses[size],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
