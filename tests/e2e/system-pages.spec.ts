import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("System and Docs pages", () => {
  test("status shows no-measurements (never 100%) and passes axe", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/status");
    await expect(page.getByText(/No measurements/i)).toBeVisible();

    const axe = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa"])
      .analyze();
    expect(
      axe.violations.filter(
        (v) => v.impact === "serious" || v.impact === "critical"
      )
    ).toEqual([]);
  });

  test("settings persist across reload and pass axe", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/settings");
    await page.getByLabel("Measurement units").selectOption("imperial");
    await page.reload();
    await expect(page.getByLabel("Measurement units")).toHaveValue("imperial");

    const axe = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa"])
      .analyze();
    expect(
      axe.violations.filter(
        (v) => v.impact === "serious" || v.impact === "critical"
      )
    ).toEqual([]);
  });

  for (const route of ["/sources", "/about", "/methodology", "/docs"]) {
    test(`${route} renders and passes axe`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(route);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

      const axe = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa"])
        .analyze();
      expect(
        axe.violations.filter(
          (v) => v.impact === "serious" || v.impact === "critical"
        )
      ).toEqual([]);
    });
  }
});
