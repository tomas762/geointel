export type EventType = "earthquake" | "wildfire" | "volcano" | "storm" | "other";

export type DataSourceKey = "usgs" | "eonet" | "firms" | "openmeteo" | "noaa";

export interface NormalizedObservation {
  observedAt: Date;
  lat: number;
  lon: number;
  geojson: Record<string, unknown>;
  magnitudeValue?: number | null;
  magnitudeUnit?: string | null;
  rawProperties: Record<string, unknown>;
}

export interface NormalizedEvent {
  source: DataSourceKey;
  externalId: string;
  eventType: EventType;
  title: string;
  description: string | null;
  status: "active" | "closed";
  occurredAt: Date;
  updatedAtProvider: Date | null;
  lat: number;
  lon: number;
  sourceUrl: string | null;
  rawProperties: Record<string, unknown>;
}

export interface NormalizedEarthquakeDetail {
  mag: number | null;
  magType: string | null;
  depthKm: number | null;
  place: string | null;
  tsunami: boolean | null;
  alert: string | null;
  mmi: number | null;
  sig: number | null;
}

export interface NormalizedFireDetection {
  source: "firms";
  externalId: string;
  lat: number;
  lon: number;
  acqAt: Date;
  satellite: string | null;
  instrument: string | null;
  confidenceRaw: string | null;
  confidenceNumeric: number | null;
  frpMw: number | null;
  brightness: number | null;
  daynight: string | null;
}

export interface NormalizedWeatherDaily {
  date: string;
  weatherCode: number;
  tempMaxC: number;
  tempMinC: number;
  precipMm: number | null;
}

export interface NormalizedWeatherHourly {
  time: string;
  tempC: number;
  precipMm: number;
}

export interface NormalizedWeatherSnapshot {
  lat: number;
  lon: number;
  timezone: string;
  observedAt: Date;
  temperatureC: number;
  apparentTempC: number | null;
  humidityPct: number | null;
  precipitationMm: number | null;
  pressureHpa: number | null;
  windSpeedKmh: number;
  windDirectionDeg: number | null;
  weatherCode: number;
  hourly: NormalizedWeatherHourly[];
  daily: NormalizedWeatherDaily[];
}
