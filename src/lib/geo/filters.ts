import { z } from "zod";

export const mapFilterSchema = z.object({
  window: z.enum(["24h", "7d", "30d"]).default("24h"),
  types: z.string().default("earthquake,wildfire,volcano,storm"),
  minMag: z.coerce.number().min(0).max(10).default(0),
  q: z.string().max(100).default(""),
  style: z.enum(["dark", "satellite"]).default("dark"),
  selectedId: z.coerce.number().int().positive().optional(),
  lat: z.coerce.number().min(-90).max(90).optional(),
  lon: z.coerce.number().min(-180).max(180).optional(),
  zoom: z.coerce.number().min(0).max(18).optional(),
});

export type MapFilters = z.infer<typeof mapFilterSchema>;

export function parseMapFilters(
  params: Record<string, string | string[] | undefined>
): MapFilters {
  const flat: Record<string, string | undefined> = {};
  for (const [k, v] of Object.entries(params)) {
    flat[k] = Array.isArray(v) ? v[0] : v;
  }
  const parsed = mapFilterSchema.safeParse(flat);
  return parsed.success ? parsed.data : mapFilterSchema.parse({});
}
