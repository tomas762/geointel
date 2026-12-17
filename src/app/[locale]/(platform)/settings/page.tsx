"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Check, Settings } from "lucide-react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  DEFAULT_SETTINGS,
  loadSettings,
  saveSettings,
  type UserSettings,
} from "@/lib/storage/settings";

export default function SettingsPage() {
  const tNav = useTranslations("nav");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [savedFlag, setSavedFlag] = useState(false);

  useEffect(() => {
    setSettings(loadSettings());
  }, []);

  function updateField<K extends keyof UserSettings>(
    key: K,
    value: UserSettings[K]
  ) {
    const next = { ...settings, [key]: value };
    setSettings(next);
    saveSettings(next);
    setSavedFlag(true);
    setTimeout(() => setSavedFlag(false), 1500);
  }

  return (
    <div className="space-y-5 max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-semibold text-[#E7EEF5]">
            <Settings className="h-5 w-5 text-[#00D4E8]" />
            {tNav("settings")}
          </h1>
          <p className="text-xs text-[#8C9EAF]">
            Preferences are persisted locally in your browser.
          </p>
        </div>
        {savedFlag ? (
          <span className="inline-flex items-center gap-1 font-mono text-xs text-[#22C98B]">
            <Check className="h-3.5 w-3.5" />
            Saved
          </span>
        ) : null}
      </div>

      <div className="rounded-[10px] border border-[#233443] bg-[#0C1520] p-5 space-y-4 text-xs">
        <div className="flex items-center justify-between">
          <div>
            <div className="font-semibold text-[#E7EEF5]">Language</div>
            <div className="text-[#8C9EAF]">Interface localization</div>
          </div>
          <div className="flex gap-1.5">
            <Button
              size="sm"
              variant={locale === "en" ? "primary" : "secondary"}
              onClick={() => router.replace(pathname, { locale: "en" })}
            >
              English
            </Button>
            <Button
              size="sm"
              variant={locale === "pt-PT" ? "primary" : "secondary"}
              onClick={() => router.replace(pathname, { locale: "pt-PT" })}
            >
              Português (PT)
            </Button>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-[#233443] pt-4">
          <div>
            <div className="font-semibold text-[#E7EEF5]">Timezone Display</div>
            <div className="text-[#8C9EAF]">Timestamps across tables and replay</div>
          </div>
          <select
            aria-label="Timezone display"
            value={settings.timezone}
            onChange={(e) =>
              updateField("timezone", e.target.value as "UTC" | "local")
            }
            className="h-9 rounded-[8px] border border-[#233443] bg-[#060B12] px-3 text-[#E7EEF5]"
          >
            <option value="UTC">UTC</option>
            <option value="local">Local Browser Time</option>
          </select>
        </div>

        <div className="flex items-center justify-between border-t border-[#233443] pt-4">
          <div>
            <div className="font-semibold text-[#E7EEF5]">Measurement Units</div>
            <div className="text-[#8C9EAF]">Weather temperature &amp; wind speed</div>
          </div>
          <select
            aria-label="Measurement units"
            value={settings.units}
            onChange={(e) =>
              updateField("units", e.target.value as "metric" | "imperial")
            }
            className="h-9 rounded-[8px] border border-[#233443] bg-[#060B12] px-3 text-[#E7EEF5]"
          >
            <option value="metric">Metric (°C, km/h)</option>
            <option value="imperial">Imperial (°F, mph)</option>
          </select>
        </div>

        <div className="flex items-center justify-between border-t border-[#233443] pt-4">
          <div>
            <div className="font-semibold text-[#E7EEF5]">Auto-Refresh</div>
            <div className="text-[#8C9EAF]">Polling interval on live globe</div>
          </div>
          <select
            aria-label="Auto refresh interval"
            value={String(settings.autoRefreshSec)}
            onChange={(e) =>
              updateField(
                "autoRefreshSec",
                Number(e.target.value) as 0 | 30 | 60
              )
            }
            className="h-9 rounded-[8px] border border-[#233443] bg-[#060B12] px-3 text-[#E7EEF5]"
          >
            <option value="60">60 seconds</option>
            <option value="30">30 seconds</option>
            <option value="0">Off</option>
          </select>
        </div>

        <div className="flex items-center justify-between border-t border-[#233443] pt-4">
          <div>
            <div className="font-semibold text-[#E7EEF5]">Reduced Motion</div>
            <div className="text-[#8C9EAF]">Disable automatic globe rotation</div>
          </div>
          <Switch
            checked={settings.reducedMotion}
            onCheckedChange={(v) => updateField("reducedMotion", v)}
            aria-label="Reduced motion"
          />
        </div>
      </div>
    </div>
  );
}
