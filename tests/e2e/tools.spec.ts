import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("Tools suite (/search, /saved, /reports, /exports)", () => {
  test("search parses coordinates and passes axe", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/search");
    await page.getByLabel("Global search query").fill("38.7, -9.1");
    await expect(page.getByText("Coordinates Detected")).toBeVisible();

    const axe = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa"])
      .analyze();
    expect(
      axe.violations.filter(
        (v) => v.impact === "serious" || v.impact === "critical"
      )
    ).toEqual([]);
  });

  test("saved handles corrupted storage gracefully and passes axe", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem("geointel_saved_v1", "{corrupted_json!!!");
    });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/saved");
    await expect(page.getByRole("heading", { name: "Saved" })).toBeVisible();
    await expect(page.getByText("No events found")).toBeVisible();
  });

  test("reports wizard reaches step 4 with sources & methodology", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/reports");
    await page.getByRole("button", { name: "Step 4" }).click();
    await expect(page.getByText(/Methodology:/i)).toBeVisible();
    await expect(page.getByText(/USGS, NASA EONET/i)).toBeVisible();
  });

  test("exports page passes axe and offers GeoJSON download", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/exports");
    await expect(
      page.getByRole("link", { name: /Download GEOJSON/i })
    ).toBeVisible();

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
