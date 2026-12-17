CREATE TABLE "daily_aggregates" (
	"id" serial PRIMARY KEY NOT NULL,
	"day" date NOT NULL,
	"event_type" text NOT NULL,
	"region_code" text DEFAULT 'GLOBAL' NOT NULL,
	"event_count" integer DEFAULT 0 NOT NULL,
	"max_metric" double precision
);
--> statement-breakpoint
CREATE TABLE "data_sources" (
	"key" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"attribution" text NOT NULL,
	"coverage_note" text NOT NULL,
	"license" text NOT NULL,
	"homepage_url" text NOT NULL,
	"is_configured" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE TABLE "earthquake_details" (
	"event_id" integer PRIMARY KEY NOT NULL,
	"mag" double precision,
	"mag_type" text,
	"depth_km" double precision,
	"place" text,
	"tsunami" boolean,
	"alert" text,
	"mmi" double precision,
	"sig" integer
);
--> statement-breakpoint
CREATE TABLE "event_observations" (
	"id" serial PRIMARY KEY NOT NULL,
	"event_id" integer NOT NULL,
	"observed_at" timestamp with time zone NOT NULL,
	"lat" double precision NOT NULL,
	"lon" double precision NOT NULL,
	"geojson" jsonb NOT NULL,
	"magnitude_value" double precision,
	"magnitude_unit" text,
	"raw_properties" jsonb
);
--> statement-breakpoint
CREATE TABLE "events" (
	"id" serial PRIMARY KEY NOT NULL,
	"source" text NOT NULL,
	"external_id" text NOT NULL,
	"event_type" text NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"status" text DEFAULT 'active' NOT NULL,
	"occurred_at" timestamp with time zone NOT NULL,
	"updated_at_provider" timestamp with time zone,
	"fetched_at" timestamp with time zone DEFAULT now() NOT NULL,
	"lat" double precision NOT NULL,
	"lon" double precision NOT NULL,
	"source_url" text,
	"region_code" text,
	"raw_properties" jsonb
);
--> statement-breakpoint
CREATE TABLE "fire_detections" (
	"id" serial PRIMARY KEY NOT NULL,
	"source" text NOT NULL,
	"external_id" text NOT NULL,
	"lat" double precision NOT NULL,
	"lon" double precision NOT NULL,
	"acq_at" timestamp with time zone NOT NULL,
	"satellite" text,
	"instrument" text,
	"confidence_raw" text,
	"confidence_numeric" integer,
	"frp_mw" double precision,
	"brightness" double precision,
	"daynight" text,
	"region_code" text
);
--> statement-breakpoint
CREATE TABLE "ingestion_runs" (
	"id" serial PRIMARY KEY NOT NULL,
	"source" text NOT NULL,
	"status" text NOT NULL,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"finished_at" timestamp with time zone,
	"duration_ms" integer,
	"items_processed" integer DEFAULT 0 NOT NULL,
	"error_message" text
);
--> statement-breakpoint
CREATE TABLE "regions" (
	"code" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"continent" text,
	"area_km2" double precision,
	"geojson" jsonb
);
--> statement-breakpoint
CREATE TABLE "source_health" (
	"source" text PRIMARY KEY NOT NULL,
	"status" text NOT NULL,
	"last_success_at" timestamp with time zone,
	"last_attempt_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_latency_ms" integer,
	"last_error" text
);
--> statement-breakpoint
CREATE TABLE "weather_snapshots" (
	"id" serial PRIMARY KEY NOT NULL,
	"lat" double precision NOT NULL,
	"lon" double precision NOT NULL,
	"timezone" text NOT NULL,
	"observed_at" timestamp with time zone NOT NULL,
	"temperature_c" double precision NOT NULL,
	"humidity_pct" double precision,
	"pressure_hpa" double precision,
	"wind_speed_kmh" double precision NOT NULL,
	"weather_code" integer NOT NULL,
	"fetched_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "earthquake_details" ADD CONSTRAINT "earthquake_details_event_id_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "event_observations" ADD CONSTRAINT "event_observations_event_id_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "daily_agg_day_type_region_uidx" ON "daily_aggregates" USING btree ("day","event_type","region_code");--> statement-breakpoint
CREATE UNIQUE INDEX "event_obs_event_time_uidx" ON "event_observations" USING btree ("event_id","observed_at","lat","lon");--> statement-breakpoint
CREATE UNIQUE INDEX "events_source_external_id_uidx" ON "events" USING btree ("source","external_id");--> statement-breakpoint
CREATE INDEX "events_type_occurred_idx" ON "events" USING btree ("event_type","occurred_at");--> statement-breakpoint
CREATE UNIQUE INDEX "fire_source_external_id_uidx" ON "fire_detections" USING btree ("source","external_id");--> statement-breakpoint
CREATE INDEX "fire_acq_at_idx" ON "fire_detections" USING btree ("acq_at");