import { and, asc, desc, eq, gte, lte, ilike, sql, ne } from "drizzle-orm";
import { db } from "@/db";
import {
  earthquakeDetails,
  eventObservations,
  events,
  fireDetections,
} from "@/db/schema";
import type {
  NormalizedEarthquakeDetail,
  NormalizedEvent,
  NormalizedFireDetection,
  NormalizedObservation,
} from "@/server/normalizers/types";

export interface EventQueryFilters {
  type?: string;
  source?: string;
  from?: Date;
  to?: Date;
  q?: string;
  minMag?: number;
  sort?: "occurred_desc" | "occurred_asc" | "mag_desc";
  page: number;
  pageSize: number;
}

export async function upsertEventWithObservations(
  eventData: NormalizedEvent,
  observations: NormalizedObservation[],
  eqDetail?: NormalizedEarthquakeDetail
): Promise<number> {
  const [inserted] = await db
    .insert(events)
    .values({
      source: eventData.source,
      externalId: eventData.externalId,
      eventType: eventData.eventType,
      title: eventData.title,
      description: eventData.description,
      status: eventData.status,
      occurredAt: eventData.occurredAt,
      updatedAtProvider: eventData.updatedAtProvider,
      fetchedAt: new Date(),
      lat: eventData.lat,
      lon: eventData.lon,
      sourceUrl: eventData.sourceUrl,
      rawProperties: eventData.rawProperties,
    })
    .onConflictDoUpdate({
      target: [events.source, events.externalId],
      set: {
        title: eventData.title,
        description: eventData.description,
        status: eventData.status,
        updatedAtProvider: eventData.updatedAtProvider,
        fetchedAt: new Date(),
        lat: eventData.lat,
        lon: eventData.lon,
        sourceUrl: eventData.sourceUrl,
        rawProperties: eventData.rawProperties,
      },
    })
    .returning({ id: events.id });

  const eventId = inserted!.id;

  if (eqDetail) {
    await db
      .insert(earthquakeDetails)
      .values({
        eventId,
        mag: eqDetail.mag,
        magType: eqDetail.magType,
        depthKm: eqDetail.depthKm,
        place: eqDetail.place,
        tsunami: eqDetail.tsunami,
        alert: eqDetail.alert,
        mmi: eqDetail.mmi,
        sig: eqDetail.sig,
      })
      .onConflictDoUpdate({
        target: [earthquakeDetails.eventId],
        set: {
          mag: eqDetail.mag,
          magType: eqDetail.magType,
          depthKm: eqDetail.depthKm,
          place: eqDetail.place,
          tsunami: eqDetail.tsunami,
          alert: eqDetail.alert,
          mmi: eqDetail.mmi,
          sig: eqDetail.sig,
        },
      });
  }

  for (const obs of observations) {
    await db
      .insert(eventObservations)
      .values({
        eventId,
        observedAt: obs.observedAt,
        lat: obs.lat,
        lon: obs.lon,
        geojson: obs.geojson,
        magnitudeValue: obs.magnitudeValue ?? null,
        magnitudeUnit: obs.magnitudeUnit ?? null,
        rawProperties: obs.rawProperties,
      })
      .onConflictDoNothing();
  }

  return eventId;
}

export async function upsertFireDetections(
  detections: NormalizedFireDetection[]
): Promise<number> {
  if (detections.length === 0) return 0;

  let count = 0;
  for (const d of detections) {
    await db
      .insert(fireDetections)
      .values({
        source: d.source,
        externalId: d.externalId,
        lat: d.lat,
        lon: d.lon,
        acqAt: d.acqAt,
        satellite: d.satellite,
        instrument: d.instrument,
        confidenceRaw: d.confidenceRaw,
        confidenceNumeric: d.confidenceNumeric,
        frpMw: d.frpMw,
        brightness: d.brightness,
        daynight: d.daynight,
      })
      .onConflictDoNothing();
    count++;
  }
  return count;
}

export async function queryEvents(filters: EventQueryFilters) {
  const conditions = [];
  if (filters.type) conditions.push(eq(events.eventType, filters.type));
  if (filters.source) conditions.push(eq(events.source, filters.source));
  if (filters.from) conditions.push(gte(events.occurredAt, filters.from));
  if (filters.to) conditions.push(lte(events.occurredAt, filters.to));
  if (filters.q) conditions.push(ilike(events.title, `%${filters.q}%`));
  if (typeof filters.minMag === "number" && filters.minMag > 0) {
    conditions.push(gte(earthquakeDetails.mag, filters.minMag));
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
  const offset = (filters.page - 1) * filters.pageSize;

  const orderBy =
    filters.sort === "occurred_asc"
      ? asc(events.occurredAt)
      : filters.sort === "mag_desc"
        ? desc(earthquakeDetails.mag)
        : desc(events.occurredAt);

  const [rows, countRows] = await Promise.all([
    db
      .select({
        event: events,
        earthquake: earthquakeDetails,
      })
      .from(events)
      .leftJoin(earthquakeDetails, eq(events.id, earthquakeDetails.eventId))
      .where(whereClause)
      .orderBy(orderBy)
      .limit(filters.pageSize)
      .offset(offset),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(events)
      .leftJoin(earthquakeDetails, eq(events.id, earthquakeDetails.eventId))
      .where(whereClause),
  ]);

  return {
    items: rows.map((r) => ({
      ...r.event,
      earthquake: r.earthquake,
    })),
    total: countRows[0]?.count ?? 0,
  };
}

export async function queryEventsSafe(filters: EventQueryFilters) {
  try {
    const res = await queryEvents(filters);
    return { ...res, dbAvailable: true };
  } catch {
    return { items: [], total: 0, dbAvailable: false };
  }
}

export async function getEventById(id: number) {
  const [row] = await db
    .select({
      event: events,
      earthquake: earthquakeDetails,
    })
    .from(events)
    .leftJoin(earthquakeDetails, eq(events.id, earthquakeDetails.eventId))
    .where(eq(events.id, id))
    .limit(1);

  if (!row) return null;

  const observations = await db
    .select()
    .from(eventObservations)
    .where(eq(eventObservations.eventId, id))
    .orderBy(eventObservations.observedAt);

  // Nearby events within ~2 degrees bounding box (PostGIS ST_DWithin ready when geom column exists)
  const nearby = await db
    .select()
    .from(events)
    .where(
      and(
        ne(events.id, id),
        gte(events.lat, row.event.lat - 2),
        lte(events.lat, row.event.lat + 2),
        gte(events.lon, row.event.lon - 2),
        lte(events.lon, row.event.lon + 2)
      )
    )
    .orderBy(desc(events.occurredAt))
    .limit(6);

  return {
    ...row.event,
    earthquake: row.earthquake,
    observations,
    nearby,
  };
}
