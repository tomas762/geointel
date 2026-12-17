import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("Wildfire Intelligence", () => {
  test("renders EONET wildfires, FIRMS unconfigured banner, and passes axe", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/wildfires");

    await expect(page.getByRole("heading", { name: "Wildfires" })).toBeVisible();
    await expect(page.getByText("FIRMS not configured")).toBeVisible();
    await expect(
      page.getByText(/Thermal detections \(FIRMS\) ≠ unique wildfires/)
    ).toBeVisible();

    const axe = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa"])
      .analyze();
    const serious = axe.violations.filter(
      (v) => v.impact === "serious" || v.impact === "critical"
    );
    expect(serious).toEqual([]);

    await page.screenshot({
      path: "test-results/screenshots/wildfires-1440.png",
      fullPage: false,
    });
  });
});
