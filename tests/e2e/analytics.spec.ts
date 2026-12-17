import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("Analytics suite", () => {
  for (const route of ["/analytics", "/analytics/regions", "/analytics/trends"]) {
    test(`${route} renders historical coverage and passes axe`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(route);

      await expect(page.getByText(/Historical Coverage:/i)).toBeVisible();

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
