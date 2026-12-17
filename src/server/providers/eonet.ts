import { z } from "zod";
import { fetchWithRetry } from "./http";

export const eonetGeometrySchema = z.object({
  magnitudeValue: z.number().nullable().optional(),
  magnitudeUnit: z.string().nullable().optional(),
  date: z.string(),
  type: z.enum(["Point", "Polygon"]),
  coordinates: z.union([
    z.tuple([z.number(), z.number()]),
    z.array(z.array(z.tuple([z.number(), z.number()]))),
  ]),
});

export const eonetEventSchema = z.object({
  id: z.string().min(1),
  title: z.string(),
  description: z.string().nullable().optional(),
  link: z.string().url(),
  closed: z.string().nullable().optional(),
  categories: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
    })
  ),
  sources: z.array(
    z.object({
      id: z.string(),
      url: z.string(),
    })
  ),
  geometry: z.array(eonetGeometrySchema),
});

export const eonetResponseSchema = z.object({
  title: z.string().optional(),
  events: z.array(eonetEventSchema),
});

export type EonetEvent = z.infer<typeof eonetEventSchema>;
export type EonetResponse = z.infer<typeof eonetResponseSchema>;

export const EONET_EVENTS_URL =
  "https://eonet.gsfc.nasa.gov/api/v3/events?limit=500&days=60&status=open";

export async function fetchEonetEvents(): Promise<EonetResponse> {
  const res = await fetchWithRetry(EONET_EVENTS_URL, { timeoutMs: 15_000 });
  const json: unknown = await res.json();
  return eonetResponseSchema.parse(json);
}
