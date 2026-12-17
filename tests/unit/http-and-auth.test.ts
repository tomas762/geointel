import http from "http";
import { describe, expect, it } from "vitest";
import {
  assertAllowedUrl,
  fetchWithRetry,
  ProviderHostError,
} from "@/server/providers/http";
import { fetchFirmsWorldCsv } from "@/server/providers/firms";
import { verifyBearerSecret } from "@/server/api/envelope";

describe("HTTP client, SSRF allowlist, and auth", () => {
  it("blocks non-allowlisted hosts (SSRF protection)", () => {
    expect(() => assertAllowedUrl("http://169.254.169.254/latest/meta-data")).toThrow(
      ProviderHostError
    );
    expect(() => assertAllowedUrl("https://evil.example.com/data")).toThrow(
      ProviderHostError
    );
    expect(() =>
      assertAllowedUrl("https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson")
    ).not.toThrow();
  });

  it("retries 500 responses with backoff and succeeds against local fake server", async () => {
    let attempts = 0;
    const server = http.createServer((_req, res) => {
      attempts++;
      if (attempts < 3) {
        res.writeHead(500);
        res.end("server error");
        return;
      }
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ ok: true }));
    });

    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
    const addr = server.address() as { port: number };

    try {
      const res = await fetchWithRetry(`http://127.0.0.1:${addr.port}/test`, {
        retries: 2,
        baseDelayMs: 20,
        timeoutMs: 1000,
        allowedHosts: new Set(["127.0.0.1"]),
      });
      expect(res.status).toBe(200);
      expect(attempts).toBe(3);
    } finally {
      server.close();
    }
  });

  it("aborts when server exceeds timeoutMs", async () => {
    const server = http.createServer((_req, res) => {
      setTimeout(() => {
        res.writeHead(200);
        res.end("late");
      }, 400);
    });

    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
    const addr = server.address() as { port: number };

    try {
      await expect(
        fetchWithRetry(`http://127.0.0.1:${addr.port}/slow`, {
          retries: 0,
          timeoutMs: 50,
          allowedHosts: new Set(["127.0.0.1"]),
        })
      ).rejects.toThrow();
    } finally {
      server.close();
    }
  });

  it("returns unconfigured when FIRMS_MAP_KEY is absent", async () => {
    const res = await fetchFirmsWorldCsv(undefined);
    expect(res).toEqual({ status: "unconfigured" });
  });

  it("verifies Bearer secret in constant time", () => {
    expect(verifyBearerSecret(null, "secret123")).toBe(false);
    expect(verifyBearerSecret("Bearer wrong", "secret123")).toBe(false);
    expect(verifyBearerSecret("Bearer secret12", "secret123")).toBe(false);
    expect(verifyBearerSecret("Bearer secret123", "secret123")).toBe(true);
  });
});
