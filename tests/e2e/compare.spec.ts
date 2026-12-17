import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("Compare Regions", () => {
  test("blocks 5th region, persists in URL, and passes axe", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/compare");

    await expect(page.getByRole("heading", { name: "Compare" })).toBeVisible();

    // Default has 3 regions; add Africa as 4th
    await page.getByRole("button", { name: "+ Africa" }).click();
    await expect(page).toHaveURL(/Africa/);
    await expect(page.getByText("Max 4 regions")).toBeVisible();
    await expect(page.getByRole("button", { name: "+ Oceania" })).toBeDisabled();

    const axe = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa"])
      .analyze();
    expect(
      axe.violations.filter(
        (v) => v.impact === "serious" || v.impact === "critical"
      )
    ).toEqual([]);
  });
});
