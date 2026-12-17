CREATE EXTENSION IF NOT EXISTS postgis;

ALTER TABLE IF EXISTS events ADD COLUMN IF NOT EXISTS geom geometry(Point, 4326) GENERATED ALWAYS AS (ST_SetSRID(ST_MakePoint(lon, lat), 4326)) STORED;
CREATE INDEX IF NOT EXISTS events_geom_gist_idx ON events USING GIST (geom);

ALTER TABLE IF EXISTS fire_detections ADD COLUMN IF NOT EXISTS geom geometry(Point, 4326) GENERATED ALWAYS AS (ST_SetSRID(ST_MakePoint(lon, lat), 4326)) STORED;
CREATE INDEX IF NOT EXISTS fire_detections_geom_gist_idx ON fire_detections USING GIST (geom);
