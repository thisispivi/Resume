import { expect, test } from "@playwright/test";

for (const viewport of [
  { width: 720, height: 450 },
  { width: 844, height: 390 },
]) {
  test(`never scrolls sideways at ${viewport.width}x${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/");
    await page.getByRole("button", { name: "Edit the example" }).click();
    await expect(page.getByLabel("Full name")).toBeVisible();
    const overflow = () =>
      page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(await overflow()).toBeLessThanOrEqual(0);
  });
}
