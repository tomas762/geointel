import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const ALL_26_ROUTES = [
  "/en",
  "/en/dashboard",
  "/en/globe",
  "/en/map",
  "/en/events",
  "/en/events/nonexistent-check",
  "/en/earthquakes",
  "/en/wildfires",
  "/en/volcanoes",
  "/en/storms",
  "/en/weather",
  "/en/analytics",
  "/en/analytics/regions",
  "/en/analytics/trends",
  "/en/replay",
  "/en/compare",
  "/en/search",
  "/en/saved",
  "/en/reports",
  "/en/exports",
  "/en/sources",
  "/en/status",
  "/en/settings",
  "/en/about",
  "/en/methodology",
  "/en/docs",
];

const VIEWPORTS = [
  { name: "1920", width: 1920, height: 1080 },
  { name: "1440", width: 1440, height: 900 },
  { name: "1280", width: 1280, height: 800 },
  { name: "1024", width: 1024, height: 768 },
  { name: "768", width: 768, height: 1024 },
  { name: "390", width: 390, height: 844 },
  { name: "320", width: 320, height: 568 },
];

const RESPONSIVE_SAMPLE_ROUTES = [
  "/en",
  "/en/dashboard",
  "/en/globe",
  "/en/map",
  "/en/events",
  "/en/earthquakes",
  "/en/wildfires",
  "/en/analytics",
  "/en/replay",
  "/en/compare",
  "/en/search",
  "/en/settings",
];

test.describe("Phase 16 — Mobile & Accessibility", () => {
  test("all 26 routes pass axe-core without serious/critical violations", async ({ page }) => {
    test.setTimeout(120_000);
    for (const route of ALL_26_ROUTES) {
      await page.goto(route, { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(250);
      const results = await new AxeBuilder({ page }).analyze();
      const serious = results.violations.filter(
        (v) => v.impact === "serious" || v.impact === "critical"
      );
      expect(
        serious,
        `Axe serious/critical violations on ${route}: ${JSON.stringify(
          serious.map((v) => ({ id: v.id, nodes: v.nodes.length }))
        )}`
      ).toEqual([]);
    }
  });

  test("7 viewports have zero horizontal overflow on key routes", async ({ page }) => {
    test.setTimeout(120_000);
    for (const route of RESPONSIVE_SAMPLE_ROUTES) {
      await page.goto(route, { waitUntil: "domcontentloaded" });
      for (const vp of VIEWPORTS) {
        await page.setViewportSize({ width: vp.width, height: vp.height });
        await page.waitForTimeout(80);
        const overflow = await page.evaluate(() => {
          return document.documentElement.scrollWidth - window.innerWidth;
        });
        expect(
          overflow,
          `Horizontal overflow of ${overflow}px on ${route} at ${vp.name}px`
        ).toBeLessThanOrEqual(1);
      }
    }
  });

  test("mobile bottom nav touch targets >= 44px and skip-to-content works", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/en/dashboard", { waitUntil: "domcontentloaded" });

    const nav = page.getByRole("navigation", { name: "Mobile navigation" });
    await expect(nav).toBeVisible();
    const links = nav.locator("a, button");
    const count = await links.count();
    expect(count).toBeGreaterThanOrEqual(4);
    for (let i = 0; i < count; i++) {
      const box = await links.nth(i).boundingBox();
      expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
    }

    await page.keyboard.press("Tab");
    const skipLink = page.getByRole("link", { name: "Skip to content" });
    await expect(skipLink).toBeFocused();
  });
});
