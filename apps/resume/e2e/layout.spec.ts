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

test("brings every section chip within reach of the mouse", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
  const rail = page.getByRole("navigation", { name: "Sections" });
  const last = rail.getByRole("button", { name: /Custom sections/ });
  await expect(last).not.toBeInViewport({ ratio: 0.9 });

  const more = page.getByRole("button", { name: "More sections" });
  await expect(async () => {
    await more.click({ timeout: 500 });
    await expect(more).toHaveCount(0, { timeout: 500 });
  }).toPass();
  await expect(last).toBeInViewport({ ratio: 0.9 });
  await expect(page.getByRole("button", { name: "Earlier sections" })).toBeVisible();
});

test("keeps the active section chip in view while the editor scrolls", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
  const rail = page.getByRole("navigation", { name: "Sections" });
  await page.locator(".workspace__content:visible").evaluate((scroller) => {
    scroller.scrollTop = scroller.scrollHeight;
  });
  await expect(rail.locator("[aria-current]")).not.toHaveText(/Basics/);
  await expect(rail.locator("[aria-current]")).toBeInViewport({ ratio: 0.9 });
});
