import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
});

test("explains a control on hover after a short delay and closes on Escape", async ({ page }) => {
  const tab = page.getByRole("tab", { name: "Design" });
  await tab.hover();
  const tooltip = page.getByRole("tooltip");
  await expect(tooltip).toHaveText("Choose the template, colors and font.");
  await expect(tab).toHaveAttribute("aria-describedby", "app-tooltip");
  await page.keyboard.press("Escape");
  await expect(tooltip).toHaveCount(0);
  await expect(tab).not.toHaveAttribute("aria-describedby", "app-tooltip");
});

test("shows tooltips to keyboard users and keeps them inside the window", async ({ page }) => {
  await page.getByRole("button", { name: "Settings" }).focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  const tooltip = page.getByRole("tooltip");
  await expect(tooltip).toBeVisible();
  const box = await tooltip.boundingBox();
  const width = page.viewportSize()?.width ?? 0;
  expect(box?.x).toBeGreaterThanOrEqual(0);
  expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(width);
});

test("explains what an ATS is on the template filter", async ({ page }) => {
  await page.getByRole("tab", { name: "Design" }).click();
  const filter = page.getByRole("button", { name: "ATS-friendly" });
  // A scroll that is still settling hides the tooltip, so hover again until it stays.
  await expect(async () => {
    await page.mouse.move(0, 0);
    await filter.hover();
    await expect(page.getByRole("tooltip")).toContainText("software that reads resumes", {
      timeout: 1000,
    });
  }).toPass();
});
