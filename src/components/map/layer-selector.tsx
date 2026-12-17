"use client";

import { useTranslations } from "next-intl";
import {
  Activity,
  Flame,
  Mountain,
  CloudLightning,
  Cloud,
  Satellite,
} from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { useUiStore, type LayerKey } from "@/stores/ui-store";
import { cn } from "@/lib/utils";

const layerConfig: Array<{
  key: LayerKey;
  labelKey: "earthquakes" | "wildfires" | "volcanoes" | "storms" | "weather";
  customLabel?: string;
  color: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { key: "earthquakes", labelKey: "earthquakes", color: "#FF5252", icon: Activity },
  { key: "wildfires", labelKey: "wildfires", color: "#FF8A24", icon: Flame },
  { key: "volcanoes", labelKey: "volcanoes", color: "#A855F7", icon: Mountain },
  { key: "storms", labelKey: "storms", color: "#299BFF", icon: CloudLightning },
  { key: "weather", labelKey: "weather", color: "#22D3EE", icon: Cloud },
];

export function LayerSelector({ className }: { className?: string }) {
  const tNav = useTranslations("nav");
  const tCtrl = useTranslations("controls");
  const layers = useUiStore((s) => s.layers);
  const toggleLayer = useUiStore((s) => s.toggleLayer);

  return (
    <div
      className={cn(
        "rounded-[10px] border border-[#233443] bg-[#0C1520] p-3.5",
        className
      )}
    >
      <div className="mb-2.5 text-xs font-semibold text-[#E7EEF5]">
        {tCtrl("layers")}
      </div>
      <div className="space-y-2">
        {layerConfig.map((item) => {
          const Icon = item.icon;
          return (
            <label
              key={item.key}
              className="flex cursor-pointer items-center justify-between gap-3 rounded-[6px] px-1.5 py-1 hover:bg-[#121F2C]"
            >
              <span className="flex items-center gap-2 text-xs text-[#E7EEF5]">
                <span style={{ color: item.color }}>
                  <Icon className="h-3.5 w-3.5" />
                </span>
                {tNav(item.labelKey)}
              </span>
              <Switch
                checked={layers[item.key]}
                onCheckedChange={() => toggleLayer(item.key)}
                aria-label={tNav(item.labelKey)}
              />
            </label>
          );
        })}
        <label className="flex cursor-pointer items-center justify-between gap-3 rounded-[6px] px-1.5 py-1 hover:bg-[#121F2C]">
          <span className="flex items-center gap-2 text-xs text-[#E7EEF5]">
            <Satellite className="h-3.5 w-3.5 text-[#8C9EAF]" />
            NASA GIBS
          </span>
          <Switch
            checked={layers.satellite}
            onCheckedChange={() => toggleLayer("satellite")}
            aria-label="NASA GIBS"
          />
        </label>
      </div>
    </div>
  );
}
