import {
  pgTable,
  serial,
  text,
  doublePrecision,
  boolean,
  integer,
  timestamp,
  jsonb,
  date,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";

export const dataSources = pgTable("data_sources", {
  key: text("key").primaryKey(),
  name: text("name").notNull(),
  attribution: text("attribution").notNull(),
  coverageNote: text("coverage_note").notNull(),
  license: text("license").notNull(),
  homepageUrl: text("homepage_url").notNull(),
  isConfigured: boolean("is_configured").default(true).notNull(),
});

export const events = pgTable(
  "events",
  {
    id: serial("id").primaryKey(),
    source: text("source").notNull(),
    externalId: text("external_id").notNull(),
    eventType: text("event_type").notNull(),
    title: text("title").notNull(),
    description: text("description"),
    status: text("status").default("active").notNull(),
    occurredAt: timestamp("occurred_at", { withTimezone: true }).notNull(),
    updatedAtProvider: timestamp("updated_at_provider", { withTimezone: true }),
    fetchedAt: timestamp("fetched_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    lat: doublePrecision("lat").notNull(),
    lon: doublePrecision("lon").notNull(),
    sourceUrl: text("source_url"),
    regionCode: text("region_code"),
    rawProperties: jsonb("raw_properties").$type<Record<string, unknown>>(),
  },
  (table) => [
    uniqueIndex("events_source_external_id_uidx").on(
      table.source,
      table.externalId
    ),
    index("events_type_occurred_idx").on(table.eventType, table.occurredAt),
  ]
);

export const eventObservations = pgTable(
  "event_observations",
  {
    id: serial("id").primaryKey(),
    eventId: integer("event_id")
      .notNull()
      .references(() => events.id, { onDelete: "cascade" }),
    observedAt: timestamp("observed_at", { withTimezone: true }).notNull(),
    lat: doublePrecision("lat").notNull(),
    lon: doublePrecision("lon").notNull(),
    geojson: jsonb("geojson").$type<Record<string, unknown>>().notNull(),
    magnitudeValue: doublePrecision("magnitude_value"),
    magnitudeUnit: text("magnitude_unit"),
    rawProperties: jsonb("raw_properties").$type<Record<string, unknown>>(),
  },
  (table) => [
    uniqueIndex("event_obs_event_time_uidx").on(
      table.eventId,
      table.observedAt,
      table.lat,
      table.lon
    ),
  ]
);

export const earthquakeDetails = pgTable("earthquake_details", {
  eventId: integer("event_id")
    .primaryKey()
    .references(() => events.id, { onDelete: "cascade" }),
  mag: doublePrecision("mag"),
  magType: text("mag_type"),
  depthKm: doublePrecision("depth_km"),
  place: text("place"),
  tsunami: boolean("tsunami"),
  alert: text("alert"),
  mmi: doublePrecision("mmi"),
  sig: integer("sig"),
});

export const fireDetections = pgTable(
  "fire_detections",
  {
    id: serial("id").primaryKey(),
    source: text("source").notNull(),
    externalId: text("external_id").notNull(),
    lat: doublePrecision("lat").notNull(),
    lon: doublePrecision("lon").notNull(),
    acqAt: timestamp("acq_at", { withTimezone: true }).notNull(),
    satellite: text("satellite"),
    instrument: text("instrument"),
    confidenceRaw: text("confidence_raw"),
    confidenceNumeric: integer("confidence_numeric"),
    frpMw: doublePrecision("frp_mw"),
    brightness: doublePrecision("brightness"),
    daynight: text("daynight"),
    regionCode: text("region_code"),
  },
  (table) => [
    uniqueIndex("fire_source_external_id_uidx").on(
      table.source,
      table.externalId
    ),
    index("fire_acq_at_idx").on(table.acqAt),
  ]
);

export const weatherSnapshots = pgTable("weather_snapshots", {
  id: serial("id").primaryKey(),
  lat: doublePrecision("lat").notNull(),
  lon: doublePrecision("lon").notNull(),
  timezone: text("timezone").notNull(),
  observedAt: timestamp("observed_at", { withTimezone: true }).notNull(),
  temperatureC: doublePrecision("temperature_c").notNull(),
  humidityPct: doublePrecision("humidity_pct"),
  pressureHpa: doublePrecision("pressure_hpa"),
  windSpeedKmh: doublePrecision("wind_speed_kmh").notNull(),
  weatherCode: integer("weather_code").notNull(),
  fetchedAt: timestamp("fetched_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const ingestionRuns = pgTable("ingestion_runs", {
  id: serial("id").primaryKey(),
  source: text("source").notNull(),
  status: text("status").notNull(), // ok | error | unconfigured
  startedAt: timestamp("started_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  finishedAt: timestamp("finished_at", { withTimezone: true }),
  durationMs: integer("duration_ms"),
  itemsProcessed: integer("items_processed").default(0).notNull(),
  errorMessage: text("error_message"),
});

export const sourceHealth = pgTable("source_health", {
  source: text("source").primaryKey(),
  status: text("status").notNull(), // recent | cached | stale | unavailable | unconfigured
  lastSuccessAt: timestamp("last_success_at", { withTimezone: true }),
  lastAttemptAt: timestamp("last_attempt_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  lastLatencyMs: integer("last_latency_ms"),
  lastError: text("last_error"),
});

export const regions = pgTable("regions", {
  code: text("code").primaryKey(),
  name: text("name").notNull(),
  continent: text("continent"),
  areaKm2: doublePrecision("area_km2"),
  geojson: jsonb("geojson").$type<Record<string, unknown>>(),
});

export const dailyAggregates = pgTable(
  "daily_aggregates",
  {
    id: serial("id").primaryKey(),
    day: date("day").notNull(),
    eventType: text("event_type").notNull(),
    regionCode: text("region_code").default("GLOBAL").notNull(),
    eventCount: integer("event_count").default(0).notNull(),
    maxMetric: doublePrecision("max_metric"),
  },
  (table) => [
    uniqueIndex("daily_agg_day_type_region_uidx").on(
      table.day,
      table.eventType,
      table.regionCode
    ),
  ]
);
