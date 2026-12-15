import { expect, test } from "@playwright/test";

test("accordion hover highlights the marker without recoloring the header", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();

  const summary = page.locator(".collapsible__summary").first();
  const marker = summary.locator(".collapsible__marker");
  const background = await summary.evaluate((element) => getComputedStyle(element).backgroundColor);
  const color = await marker.evaluate((element) => getComputedStyle(element).color);
  await summary.hover();
  await expect(summary).toHaveCSS("background-color", background);
  await expect(marker).not.toHaveCSS("color", color);
});
