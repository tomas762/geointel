import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg" | "icon";
}

const variantClasses: Record<NonNullable<ButtonProps["variant"]>, string> = {
  primary:
    "bg-[#00D4E8] text-[#05090F] font-semibold border border-[#00D4E8] hover:bg-[#3BE3F3] hover:shadow-[0_0_24px_-4px_rgba(0,212,232,0.7)]",
  secondary:
    "bg-[#101B28] text-[#E7EEF5] border border-[#1B2A38] hover:border-[#00D4E8]/60 hover:bg-[#15243A]",
  ghost:
    "bg-transparent text-[#8C9EAF] hover:text-[#E7EEF5] hover:bg-[#101B28] border border-transparent",
  danger:
    "bg-[#FF5252]/12 text-[#FF5252] border border-[#FF5252]/40 hover:bg-[#FF5252]/22",
};

const sizeClasses: Record<NonNullable<ButtonProps["size"]>, string> = {
  sm: "h-8 px-3 text-xs rounded-[4px]",
  md: "h-9 px-4 text-sm rounded-[5px]",
  lg: "h-11 px-5 text-sm rounded-[5px]",
  icon: "h-10 w-10 min-h-[44px] min-w-[44px] md:min-h-[36px] md:min-w-[36px] md:h-9 md:w-9 rounded-[5px] justify-center",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "secondary", size = "md", ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center gap-2 whitespace-nowrap transition-[background-color,border-color,box-shadow,transform] duration-150 ease-out active:translate-y-px disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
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
