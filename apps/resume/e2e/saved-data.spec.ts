import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

const stored = (page: Page) =>
  page.evaluate(() => localStorage.getItem("resume-builder-state-v3") ?? "");

test("keeps a website typed without a scheme after a reload, without linking it", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
  const experience = page.locator("#section-experience");
  await experience.locator("summary").first().click();
  await experience.locator(".entry-list__summary").first().click();
  const website = experience.getByLabel("Website").first();
  await website.fill("acme.example.com");
  await page.reload();

  await expect.poll(() => stored(page)).toContain("acme.example.com");
  await expect(page.locator("#resume-preview a[href*='acme.example.com']")).toHaveCount(0);
});

test("saves nothing until the start dialog is answered", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.waitForFunction(() => performance.now() > 1500);
  await page.reload();
  await expect(page.getByRole("button", { name: "Edit the example" })).toBeVisible();
  expect(await stored(page)).toBe("");
});
