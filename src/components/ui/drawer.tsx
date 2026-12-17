"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export const Drawer = DialogPrimitive.Root;
export const DrawerTrigger = DialogPrimitive.Trigger;
export const DrawerClose = DialogPrimitive.Close;

export interface DrawerContentProps
  extends React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> {
  side?: "left" | "right" | "bottom";
}

export const DrawerContent = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  DrawerContentProps
>(({ className, side = "right", children, ...props }, ref) => (
  <DialogPrimitive.Portal>
    <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-[#060B12]/80" />
    <DialogPrimitive.Content
      ref={ref}
      className={cn(
        "fixed z-50 flex flex-col border-[#233443] bg-[#0C1520] p-4 text-[#E7EEF5] shadow-2xl focus:outline-none",
        side === "right" &&
          "inset-y-0 right-0 w-full max-w-[360px] border-l",
        side === "left" &&
          "inset-y-0 left-0 w-full max-w-[280px] border-r",
        side === "bottom" &&
          "inset-x-0 bottom-0 max-h-[85vh] rounded-t-[10px] border-t",
        className
      )}
      {...props}
    >
      {children}
      <DialogPrimitive.Close
        aria-label="Close"
        className="absolute right-3 top-3 rounded-[6px] p-1.5 text-[#8C9EAF] hover:bg-[#121F2C] hover:text-[#E7EEF5] cursor-pointer"
      >
        <X className="h-4 w-4" />
      </DialogPrimitive.Close>
    </DialogPrimitive.Content>
  </DialogPrimitive.Portal>
));
DrawerContent.displayName = "DrawerContent";

export const DrawerTitle = DialogPrimitive.Title;
