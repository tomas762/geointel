import { z } from "zod";
import { fetchWithRetry } from "./http";

export const usgsFeatureSchema = z.object({
  id: z.string().min(1),
  type: z.literal("Feature"),
  properties: z.object({
    mag: z.number().nullable(),
    place: z.string().nullable(),
    time: z.number(),
    updated: z.number().nullable().optional(),
    url: z.string().url().nullable().optional(),
    mmi: z.number().nullable().optional(),
    alert: z.string().nullable().optional(),
    status: z.string().nullable().optional(),
    tsunami: z.number().nullable().optional(),
    sig: z.number().nullable().optional(),
    magType: z.string().nullable().optional(),
    type: z.string().nullable().optional(),
    title: z.string().nullable().optional(),
  }),
  geometry: z.object({
    type: z.literal("Point"),
    coordinates: z.tuple([z.number(), z.number(), z.number().optional()]),
  }),
});

export const usgsFeedSchema = z.object({
  type: z.literal("FeatureCollection"),
  metadata: z.object({
    generated: z.number(),
    title: z.string().optional(),
    status: z.number().optional(),
  }),
  features: z.array(usgsFeatureSchema),
});

export type UsgsFeed = z.infer<typeof usgsFeedSchema>;
export type UsgsFeature = z.infer<typeof usgsFeatureSchema>;

export const USGS_ALL_DAY_URL =
  "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson";

export const USGS_ALL_WEEK_URL =
  "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_week.geojson";

export async function fetchUsgsAllDay(): Promise<UsgsFeed> {
  const res = await fetchWithRetry(USGS_ALL_DAY_URL, { timeoutMs: 12_000 });
  const json: unknown = await res.json();
  return usgsFeedSchema.parse(json);
}

export async function fetchUsgsAllWeek(): Promise<UsgsFeed> {
  const res = await fetchWithRetry(USGS_ALL_WEEK_URL, { timeoutMs: 15_000 });
  const json: unknown = await res.json();
  return usgsFeedSchema.parse(json);
}
