import { z } from "zod";

const savedEventSchema = z.object({
  id: z.number(),
  title: z.string(),
  eventType: z.string(),
  folder: z.string().default("General"),
  savedAt: z.string().optional(),
});

const savedSearchSchema = z.object({
  id: z.string(),
  label: z.string(),
  href: z.string(),
  createdAt: z.string(),
});

export const savedStoreSchema = z.object({
  version: z.literal(1),
  events: z.array(savedEventSchema),
  searches: z.array(savedSearchSchema),
});

export type SavedStore = z.infer<typeof savedStoreSchema>;

export const DEFAULT_SAVED_STORE: SavedStore = {
  version: 1,
  events: [],
  searches: [],
};

export const SAVED_STORAGE_KEY = "geointel_saved_v1";

export function parseSavedStore(raw: string | null | undefined): SavedStore {
  if (!raw) return { ...DEFAULT_SAVED_STORE, events: [], searches: [] };
  try {
    const parsedJson: unknown = JSON.parse(raw);
    const validated = savedStoreSchema.safeParse(parsedJson);
    if (validated.success) {
      return validated.data;
    }
  } catch {
    // Corrupted JSON falls back cleanly to default store
  }
  return { ...DEFAULT_SAVED_STORE, events: [], searches: [] };
}

export function loadSavedStore(): SavedStore {
  if (typeof window === "undefined") {
    return { ...DEFAULT_SAVED_STORE, events: [], searches: [] };
  }
  try {
    return parseSavedStore(window.localStorage.getItem(SAVED_STORAGE_KEY));
  } catch {
    return { ...DEFAULT_SAVED_STORE, events: [], searches: [] };
  }
}

export function saveSavedStore(store: SavedStore): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota errors
  }
}
