import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("Weather module", () => {
  test("renders Open-Meteo forecast, toggles units, and passes axe", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/weather");

    await expect(
      page.getByRole("heading", { name: /Weather — Lisbon/i })
    ).toBeVisible();
    await expect(page.getByText(/7-Day Forecast/i)).toBeVisible({
      timeout: 15_000,
    });

    await page.getByRole("button", { name: "°F / mph" }).click();
    await expect(page.getByText(/°F/).first()).toBeVisible();
    await expect(page.getByText(/mph/).first()).toBeVisible();

    const axe = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa"])
      .analyze();
    expect(
      axe.violations.filter(
        (v) => v.impact === "serious" || v.impact === "critical"
      )
    ).toEqual([]);

    await page.screenshot({
      path: "test-results/screenshots/weather-1440.png",
      fullPage: false,
    });
  });
});
