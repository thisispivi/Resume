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

test("asks which version to keep when another tab saves", async ({ context, page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
  await expect.poll(() => stored(page)).not.toBe("");
  const other = await context.newPage();
  await other.goto("/");
  await expect(other.getByLabel("Full name")).toBeVisible();

  await other.getByLabel("Full name").fill("Name From Other Tab");
  await expect.poll(() => stored(page)).toContain("Name From Other Tab");
  const notice = page.getByRole("alert").filter({ hasText: "changed in another tab" });
  await expect(notice).toBeVisible();
  await expect(other.getByText("changed in another tab")).toHaveCount(0);

  await page.getByLabel("Job title").fill("Title From First Tab");
  await page.reload();
  await expect(page.getByLabel("Full name")).toHaveValue("Name From Other Tab");
  await expect(page.getByLabel("Job title")).not.toHaveValue("Title From First Tab");

  await other.getByLabel("Full name").fill("Changed Again");
  await expect(notice).toBeVisible();
  await notice.getByRole("button", { name: "Keep this version" }).click();
  await expect(notice).toHaveCount(0);
  await expect.poll(() => stored(page)).toContain("Name From Other Tab");

  await other.getByRole("button", { name: "Use the other version" }).click();
  await expect(other.getByLabel("Full name")).toHaveValue("Name From Other Tab");
});

test("saves nothing until the start dialog is answered", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.waitForFunction(() => performance.now() > 1500);
  await page.reload();
  await expect(page.getByRole("button", { name: "Edit the example" })).toBeVisible();
  expect(await stored(page)).toBe("");
});
