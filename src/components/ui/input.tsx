import * as React from "react";
import { cn } from "@/lib/utils";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = "text", ...props }, ref) => {
    return (
      <input
        ref={ref}
        type={type}
        className={cn(
          "flex h-9 w-full rounded-[5px] border border-[#1B2A38] bg-[#0A121B] px-3 py-1.5 text-sm text-[#E7EEF5] placeholder:text-[#8C9EAF] transition-colors duration-150 focus:border-[#00D4E8] focus:shadow-[0_0_0_3px_rgba(0,212,232,0.12)] focus:outline-none disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";
