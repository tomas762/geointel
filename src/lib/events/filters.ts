import { z } from "zod";

export const eventsExplorerFilterSchema = z.object({
  type: z
    .enum(["all", "earthquake", "wildfire", "volcano", "storm", "other"])
    .default("all"),
  source: z.enum(["all", "usgs", "eonet", "firms", "noaa"]).default("all"),
  minMag: z.coerce.number().min(0).max(10).default(0),
  q: z.string().max(120).default(""),
  sort: z.enum(["occurred_desc", "occurred_asc", "mag_desc"]).default("occurred_desc"),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(25),
});

export type EventsExplorerFilters = z.infer<typeof eventsExplorerFilterSchema>;

export function parseEventsExplorerFilters(
  params: Record<string, string | string[] | undefined>
): EventsExplorerFilters {
  const flat: Record<string, string | undefined> = {};
  for (const [k, v] of Object.entries(params)) {
    flat[k] = Array.isArray(v) ? v[0] : v;
  }
  const parsed = eventsExplorerFilterSchema.safeParse(flat);
  return parsed.success ? parsed.data : eventsExplorerFilterSchema.parse({});
}
