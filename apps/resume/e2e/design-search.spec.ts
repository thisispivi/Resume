import { expect, test } from "@playwright/test";

test("searches the Design panel and restores choices when cleared", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
  await page.getByRole("tab", { name: "Design" }).click();
  const search = page.getByRole("textbox", { name: "Search designs" });
  const cards = page.locator(".template-gallery__card");
  await expect(cards).toHaveCount(45);
  await search.fill("RÉCEIPT");
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toContainText("Receipt");
  await search.fill("INK CORAL");
  await expect(page.locator(".palette-picker .swatch")).toHaveCount(1);
  await expect(page.locator(".palette-picker .swatch")).toHaveAttribute("aria-label", "Ink Coral");
  await search.fill("inter");
  await page.getByRole("combobox", { name: "Font", exact: true }).click();
  await expect(page.getByRole("option", { name: "Inter", exact: true })).toBeVisible();
  await expect(page.getByRole("option", { name: "Roboto", exact: true })).toHaveCount(0);
  await page.keyboard.press("Escape");
  await search.fill("no-such-design-123");
  await expect(cards).toHaveCount(0);
  await expect(page.getByText("No matching designs")).toBeVisible();
  await search.clear();
  await expect(cards).toHaveCount(45);
});
