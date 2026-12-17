import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("Globe 3D and Map 2D", () => {
  test("globe shows NoWebGLFallback when WebGL is disabled", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      const origGetContext = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (
        this: HTMLCanvasElement,
        type: string,
        ...args: unknown[]
      ) {
        if (type === "webgl" || type === "webgl2" || type === "experimental-webgl") {
          return null;
        }
        return origGetContext.apply(this, [type, ...args] as never);
      } as typeof HTMLCanvasElement.prototype.getContext;
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/globe");
    await page.waitForLoadState("networkidle");

    await expect(page.getByText("3D Globe Unavailable")).toBeVisible();
    await expect(page.getByRole("link", { name: "Use 2D Map" })).toBeVisible();

    await page.screenshot({
      path: "test-results/screenshots/globe-nowebgl-1440.png",
      fullPage: false,
    });
  });

  test("map renders, updates URL filter params, and passes axe", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/map", { waitUntil: "networkidle" });

    await expect(page.getByRole("heading", { name: "World Map" })).toBeVisible();

    await page.getByRole("button", { name: "7d" }).click();
    await expect(page).toHaveURL(/window=7d/, { timeout: 10000 });

    const axe = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa"])
      .analyze();
    const serious = axe.violations.filter(
      (v) => v.impact === "serious" || v.impact === "critical"
    );
    expect(serious).toEqual([]);

    await page.screenshot({
      path: "test-results/screenshots/map-1440.png",
      fullPage: false,
    });
  });
});
