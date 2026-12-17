import { expect, test } from "@playwright/test";

test("searches templates only and restores choices when cleared", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
  await page.getByRole("tab", { name: "Design" }).click();
  const search = page.getByRole("textbox", { name: "Search templates" });
  const cards = page.locator(".template-gallery__card");
  await expect(cards).toHaveCount(45);
  await search.fill("RÉCEIPT");
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toContainText("Receipt");
  await search.fill("inter");
  await expect(page.locator(".palette-picker .swatch").first()).toBeVisible();
  await page.getByRole("combobox", { name: "Font", exact: true }).click();
  await expect(page.getByRole("option", { name: "Roboto", exact: true })).toBeVisible();
  await page.keyboard.press("Escape");
  await search.fill("no-such-design-123");
  await expect(cards).toHaveCount(0);
  await expect(page.getByText("No template matches your search.")).toBeVisible();
  await search.clear();
  await expect(cards).toHaveCount(45);
});
