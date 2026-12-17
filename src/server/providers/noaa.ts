import { z } from "zod";
import { fetchWithRetry } from "./http";

export const noaaStormSchema = z.object({
  id: z.string(),
  binNumber: z.string().optional(),
  name: z.string(),
  classification: z.string().optional(),
  intensity: z.string().optional(),
  pressure: z.string().optional(),
  latitudeNumeric: z.number(),
  longitudeNumeric: z.number(),
  movementDir: z.number().optional(),
  movementSpeed: z.number().optional(),
  lastUpdate: z.string(),
});

export const noaaCurrentStormsSchema = z.object({
  activeStorms: z.array(noaaStormSchema).default([]),
});

export type NoaaStorm = z.infer<typeof noaaStormSchema>;
export type NoaaCurrentStorms = z.infer<typeof noaaCurrentStormsSchema>;

export const NOAA_NHC_URL = "https://www.nhc.noaa.gov/CurrentStorms.json";

export async function fetchNoaaActiveStorms(): Promise<NoaaCurrentStorms> {
  const res = await fetchWithRetry(NOAA_NHC_URL, { timeoutMs: 10_000 });
  const json: unknown = await res.json();
  return noaaCurrentStormsSchema.parse(json);
}
