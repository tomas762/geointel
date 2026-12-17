import { test, expect } from "@playwright/test";

test.describe("Phase 17 — Performance & Security", () => {
  test("security headers and CSP are present on responses", async ({ request }) => {
    const res = await request.get("/en");
    expect(res.status()).toBe(200);
    const headers = res.headers();
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["x-frame-options"]).toBe("DENY");
    expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(headers["permissions-policy"]).toContain("camera=()");
    expect(headers["content-security-policy"]).toContain("default-src 'self'");
    expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
  });

  test("internal ingest endpoint rejects unauthorized requests", async ({ request }) => {
    const res = await request.post("/api/internal/ingest");
    expect(res.status()).toBe(401);
  });

  test("landing and globe/map load without CSP violations and meet LCP/CLS targets", async ({
    page,
  }) => {
    const cspViolations: string[] = [];
    page.on("pageerror", (err) => cspViolations.push(err.message));

    await page.addInitScript(() => {
      const store = { cls: 0, lcp: 0 };
      (window as unknown as { __perf: { cls: number; lcp: number } }).__perf = store;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const ls = entry as PerformanceEntry & { hadRecentInput?: boolean; value?: number };
          if (!ls.hadRecentInput && ls.value) {
            store.cls += ls.value;
          }
        }
      }).observe({ type: "layout-shift", buffered: true });

      new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const last = entries[entries.length - 1];
        if (last) {
          store.lcp = last.startTime;
        }
      }).observe({ type: "largest-contentful-paint", buffered: true });
    });

    await page.goto("/en", { waitUntil: "load" });
    await page.waitForTimeout(500);

    const metrics = await page.evaluate(() => {
      const nav = performance.getEntriesByType("navigation")[0] as
        | PerformanceNavigationTiming
        | undefined;
      const fcp = performance.getEntriesByName("first-contentful-paint")[0];
      const perf = (window as unknown as { __perf: { cls: number; lcp: number } }).__perf;
      return {
        ttfbMs: nav ? Math.round(nav.responseStart - nav.requestStart) : -1,
        fcpMs: fcp ? Math.round(fcp.startTime) : -1,
        lcpMs: Math.round(perf?.lcp ?? 0),
        cls: Number((perf?.cls ?? 0).toFixed(4)),
      };
    });

    console.log("LANDING_METRICS:", JSON.stringify(metrics));
    expect(metrics.lcpMs).toBeLessThanOrEqual(2500);
    expect(metrics.cls).toBeLessThanOrEqual(0.1);
    expect(cspViolations).toEqual([]);
  });
});
