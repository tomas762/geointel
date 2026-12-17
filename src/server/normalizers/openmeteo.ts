import type { OpenMeteoForecast } from "../providers/openmeteo";
import type {
  NormalizedWeatherDaily,
  NormalizedWeatherHourly,
  NormalizedWeatherSnapshot,
} from "./types";

export function normalizeOpenMeteoForecast(
  forecast: OpenMeteoForecast
): NormalizedWeatherSnapshot {
  const daily: NormalizedWeatherDaily[] = [];
  if (forecast.daily) {
    const len = forecast.daily.time.length;
    for (let i = 0; i < len; i++) {
      daily.push({
        date: forecast.daily.time[i]!,
        weatherCode: forecast.daily.weather_code[i] ?? 0,
        tempMaxC: forecast.daily.temperature_2m_max[i] ?? 0,
        tempMinC: forecast.daily.temperature_2m_min[i] ?? 0,
        precipMm: forecast.daily.precipitation_sum?.[i] ?? null,
      });
    }
  }

  const hourly: NormalizedWeatherHourly[] = [];
  if (forecast.hourly) {
    const len = Math.min(24, forecast.hourly.time.length);
    for (let i = 0; i < len; i++) {
      hourly.push({
        time: forecast.hourly.time[i]!,
        tempC: forecast.hourly.temperature_2m[i] ?? 0,
        precipMm: forecast.hourly.precipitation?.[i] ?? 0,
      });
    }
  }

  return {
    lat: forecast.latitude,
    lon: forecast.longitude,
    timezone: forecast.timezone,
    observedAt: new Date(forecast.current.time),
    temperatureC: forecast.current.temperature_2m,
    apparentTempC: forecast.current.apparent_temperature ?? null,
    humidityPct: forecast.current.relative_humidity_2m ?? null,
    precipitationMm: forecast.current.precipitation ?? null,
    pressureHpa: forecast.current.surface_pressure ?? null,
    windSpeedKmh: forecast.current.wind_speed_10m,
    windDirectionDeg: forecast.current.wind_direction_10m ?? null,
    weatherCode: forecast.current.weather_code,
    hourly,
    daily,
  };
}
