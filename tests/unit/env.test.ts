import { describe, expect, it } from "vitest";
import { parseServerEnv } from "@/lib/env";

describe("parseServerEnv", () => {
  it("parses valid required env vars and treats empty FIRMS_MAP_KEY as undefined", () => {
    const parsed = parseServerEnv({
      DATABASE_URL: "postgresql://geointel:pass@localhost:5432/geointel",
      REDIS_URL: "redis://localhost:6379",
      INGEST_SECRET: "1234567890abcdef",
      FIRMS_MAP_KEY: "   ",
      NODE_ENV: "test",
    });

    expect(parsed.DATABASE_URL).toContain("postgresql://");
    expect(parsed.FIRMS_MAP_KEY).toBeUndefined();
    expect(parsed.NODE_ENV).toBe("test");
  });

  it("throws when INGEST_SECRET is too short", () => {
    expect(() =>
      parseServerEnv({
        DATABASE_URL: "postgresql://geointel:pass@localhost:5432/geointel",
        REDIS_URL: "redis://localhost:6379",
        INGEST_SECRET: "short",
      })
    ).toThrow();
  });
});
