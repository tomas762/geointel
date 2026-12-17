import { timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";

export type FreshnessState = "recent" | "cached" | "stale" | "unavailable";

export interface ApiMeta {
  source: string;
  fetchedAt: string;
  freshness: FreshnessState;
  page?: number;
  pageSize?: number;
  total?: number;
}

export function apiSuccess<T>(
  data: T,
  meta: ApiMeta,
  status = 200
): NextResponse {
  return NextResponse.json(
    {
      data,
      meta,
      error: null,
    },
    { status }
  );
}

export function apiError(
  message: string,
  status = 400,
  source = "internal"
): NextResponse {
  return NextResponse.json(
    {
      data: null,
      meta: {
        source,
        fetchedAt: new Date().toISOString(),
        freshness: "unavailable" as FreshnessState,
      },
      error: { message },
    },
    { status }
  );
}

export function verifyBearerSecret(
  authHeader: string | null,
  expectedSecret: string | undefined
): boolean {
  if (!authHeader || !expectedSecret) return false;
  const prefix = "Bearer ";
  if (!authHeader.startsWith(prefix)) return false;

  const provided = authHeader.slice(prefix.length);
  const a = Buffer.from(provided, "utf8");
  const b = Buffer.from(expectedSecret, "utf8");

  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}
