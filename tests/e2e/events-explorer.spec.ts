import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("Event Explorer and Detail", () => {
  test("explorer filters persist in URL and pass axe", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/events", { waitUntil: "networkidle" });

    await expect(page.getByRole("heading", { name: "Events", exact: true })).toBeVisible();

    await page.getByLabel("Event type").selectOption("earthquake");
    await expect(page).toHaveURL(/type=earthquake/, { timeout: 10000 });

    await page.reload();
    await expect(page.getByLabel("Event type")).toHaveValue("earthquake");

    const axe = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa"])
      .analyze();
    const serious = axe.violations.filter(
      (v) => v.impact === "serious" || v.impact === "critical"
    );
    expect(serious).toEqual([]);

    await page.screenshot({
      path: "test-results/screenshots/events-1440.png",
      fullPage: false,
    });
  });

  test("non-existent event id renders 404 page", async ({ page }) => {
    await page.goto("/events/999999");
    await expect(page.getByText("Page Not Found")).toBeVisible();
  });
});
