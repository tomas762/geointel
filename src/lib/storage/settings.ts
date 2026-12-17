import { z } from "zod";

export const userSettingsSchema = z.object({
  version: z.literal(1),
  timezone: z.enum(["UTC", "local"]).default("UTC"),
  units: z.enum(["metric", "imperial"]).default("metric"),
  autoRefreshSec: z.union([z.literal(0), z.literal(30), z.literal(60)]).default(60),
  reducedMotion: z.boolean().default(false),
});

export type UserSettings = z.infer<typeof userSettingsSchema>;

export const DEFAULT_SETTINGS: UserSettings = {
  version: 1,
  timezone: "UTC",
  units: "metric",
  autoRefreshSec: 60,
  reducedMotion: false,
};

export const SETTINGS_STORAGE_KEY = "geointel_settings_v1";

export function parseSettings(raw: string | null | undefined): UserSettings {
  if (!raw) return { ...DEFAULT_SETTINGS };
  try {
    const parsed = userSettingsSchema.safeParse(JSON.parse(raw));
    if (parsed.success) return parsed.data;
  } catch {
    // Corrupted JSON falls back cleanly
  }
  return { ...DEFAULT_SETTINGS };
}

export function loadSettings(): UserSettings {
  if (typeof window === "undefined") return { ...DEFAULT_SETTINGS };
  try {
    return parseSettings(window.localStorage.getItem(SETTINGS_STORAGE_KEY));
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: UserSettings): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage errors
  }
}

export function formatUptimeOrEmpty(uptimePct: number | null): string {
  if (uptimePct === null || Number.isNaN(uptimePct)) {
    return "No measurements";
  }
  return `${uptimePct.toFixed(2)}%`;
}
