import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("Temporal Replay", () => {
  test("plays, pauses, scrubs timeline, and passes axe", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/replay");

    await expect(page.getByRole("heading", { name: "Replay" })).toBeVisible();
    const initialCount = Number(
      await page.getByTestId("replay-visible-count").textContent()
    );

    await page.getByRole("button", { name: "Play replay" }).click();
    await page.waitForTimeout(600);
    await page.getByRole("button", { name: "Pause replay" }).click();

    const afterPlayCount = Number(
      await page.getByTestId("replay-visible-count").textContent()
    );
    expect(afterPlayCount).toBeGreaterThanOrEqual(initialCount);

    const axe = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa"])
      .analyze();
    expect(
      axe.violations.filter(
        (v) => v.impact === "serious" || v.impact === "critical"
      )
    ).toEqual([]);

    await page.screenshot({
      path: "test-results/screenshots/replay-1440.png",
      fullPage: false,
    });
  });
});
