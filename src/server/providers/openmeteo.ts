import { z } from "zod";
import { fetchWithRetry } from "./http";

export const openMeteoForecastSchema = z.object({
  latitude: z.number(),
  longitude: z.number(),
  timezone: z.string(),
  elevation: z.number().optional(),
  current: z.object({
    time: z.string(),
    temperature_2m: z.number(),
    apparent_temperature: z.number().optional(),
    relative_humidity_2m: z.number().optional(),
    precipitation: z.number().optional(),
    surface_pressure: z.number().optional(),
    wind_speed_10m: z.number(),
    wind_direction_10m: z.number().optional(),
    weather_code: z.number(),
  }),
  hourly: z
    .object({
      time: z.array(z.string()),
      temperature_2m: z.array(z.number()),
      precipitation: z.array(z.number()).optional(),
    })
    .optional(),
  daily: z
    .object({
      time: z.array(z.string()),
      weather_code: z.array(z.number()),
      temperature_2m_max: z.array(z.number()),
      temperature_2m_min: z.array(z.number()),
      precipitation_sum: z.array(z.number()).optional(),
    })
    .optional(),
});

export const openMeteoGeocodingSchema = z.object({
  results: z
    .array(
      z.object({
        id: z.number(),
        name: z.string(),
        latitude: z.number(),
        longitude: z.number(),
        country: z.string().optional(),
        country_code: z.string().optional(),
        timezone: z.string().optional(),
      })
    )
    .optional()
    .default([]),
});

export type OpenMeteoForecast = z.infer<typeof openMeteoForecastSchema>;
export type OpenMeteoGeocoding = z.infer<typeof openMeteoGeocodingSchema>;

export async function fetchOpenMeteoForecast(
  lat: number,
  lon: number
): Promise<OpenMeteoForecast> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,surface_pressure,wind_speed_10m,wind_direction_10m,weather_code&hourly=temperature_2m,precipitation&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=auto`;
  const res = await fetchWithRetry(url, { timeoutMs: 12_000, retries: 2 });
  const json: unknown = await res.json();
  return openMeteoForecastSchema.parse(json);
}

export async function searchOpenMeteoLocations(
  query: string,
  count = 5
): Promise<OpenMeteoGeocoding> {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
    query
  )}&count=${count}`;
  const res = await fetchWithRetry(url, { timeoutMs: 10_000 });
  const json: unknown = await res.json();
  return openMeteoGeocodingSchema.parse(json);
}
