import { expect, test } from "@playwright/test";

test("keeps disclosure and scroll state per workspace tab", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 600 });
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();

  const content = page.getByRole("tabpanel", { name: "Content" });
  const experience = content.locator("summary").filter({ hasText: "Experience" }).first();
  await experience.click();
  const experienceEntry = content
    .locator(".entry-list__summary")
    .filter({ hasText: "Consultant" })
    .first();
  await experienceEntry.click();
  const body = experienceEntry.locator("..").locator(".entry-list__body");
  await expect(body).toBeVisible();
  const scroll = await content.evaluate((panel) => {
    panel.scrollTop = 500;
    return panel.scrollTop;
  });
  expect(scroll).toBeGreaterThan(0);

  await page.getByRole("tab", { name: "Design" }).click();
  const design = page.getByRole("tabpanel", { name: "Design" });
  expect(await design.evaluate((panel) => panel.scrollTop)).toBe(0);
  await expect(content).toHaveCount(0);
  await expect(page.getByRole("textbox", { name: "Full name" })).toHaveCount(0);
  const designScroll = await design.evaluate((panel) => {
    panel.scrollTop = 350;
    return panel.scrollTop;
  });

  await page.getByRole("tab", { name: "Content" }).click();
  await expect(body).toBeVisible();
  expect(await content.evaluate((panel) => panel.scrollTop)).toBe(scroll);

  await page.getByRole("tab", { name: "Design" }).click();
  expect(await design.evaluate((panel) => panel.scrollTop)).toBe(designScroll);
});
