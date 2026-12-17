import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("Volcanoes and Storms", () => {
  test("volcanoes page renders without invented alert levels and passes axe", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/volcanoes");

    await expect(page.getByRole("heading", { name: "Volcanoes" })).toBeVisible();
    await expect(
      page.getByText(/unverified alert levels are omitted/i)
    ).toBeVisible();

    const axe = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa"])
      .analyze();
    expect(
      axe.violations.filter(
        (v) => v.impact === "serious" || v.impact === "critical"
      )
    ).toEqual([]);

    await page.screenshot({
      path: "test-results/screenshots/volcanoes-1440.png",
      fullPage: false,
    });
  });

  test("storms page renders NOAA coverage notice and passes axe", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/storms");

    await expect(page.getByRole("heading", { name: "Storms" })).toBeVisible();
    await expect(
      page.getByText(/NOAA NHC covers Atlantic & Eastern\/Central Pacific/i)
    ).toBeVisible();

    const axe = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa"])
      .analyze();
    expect(
      axe.violations.filter(
        (v) => v.impact === "serious" || v.impact === "critical"
      )
    ).toEqual([]);

    await page.screenshot({
      path: "test-results/screenshots/storms-1440.png",
      fullPage: false,
    });
  });
});
