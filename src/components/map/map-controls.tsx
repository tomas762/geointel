"use client";

import { useTranslations } from "next-intl";
import {
  Plus,
  Minus,
  Crosshair,
  Compass,
  Globe,
  Maximize2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface MapControlsProps {
  onZoomIn?: () => void;
  onZoomOut?: () => void;
  onRecenter?: () => void;
  onNorthUp?: () => void;
  onToggle3d?: () => void;
  onFullscreen?: () => void;
  className?: string;
}

export function MapControls({
  onZoomIn,
  onZoomOut,
  onRecenter,
  onNorthUp,
  onToggle3d,
  onFullscreen,
  className,
}: MapControlsProps) {
  const t = useTranslations("controls");

  return (
    <div
      className={cn(
        "inline-flex flex-wrap items-center gap-1 rounded-[10px] border border-[#233443] bg-[#0C1520] p-1",
        className
      )}
    >
      <Button
        variant="ghost"
        size="icon"
        onClick={onZoomIn}
        aria-label={t("zoomIn")}
        title={t("zoomIn")}
      >
        <Plus className="h-4 w-4" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        onClick={onZoomOut}
        aria-label={t("zoomOut")}
        title={t("zoomOut")}
      >
        <Minus className="h-4 w-4" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        onClick={onRecenter}
        aria-label={t("recenter")}
        title={t("recenter")}
      >
        <Crosshair className="h-4 w-4" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        onClick={onNorthUp}
        aria-label={t("northUp")}
        title={t("northUp")}
      >
        <Compass className="h-4 w-4" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        onClick={onToggle3d}
        aria-label={t("toggle3d")}
        title={t("toggle3d")}
      >
        <Globe className="h-4 w-4" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        onClick={onFullscreen}
        aria-label={t("fullscreen")}
        title={t("fullscreen")}
      >
        <Maximize2 className="h-4 w-4" />
      </Button>
    </div>
  );
}
