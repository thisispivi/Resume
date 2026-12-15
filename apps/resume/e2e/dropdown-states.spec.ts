import { expect, test } from "@playwright/test";

test("marks the selected dropdown option separately from keyboard highlighting", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
  await page.getByRole("button", { name: "Settings" }).click();
  const language = page.getByRole("combobox", { name: "App language" });
  await language.press("Enter");
  const selected = page.getByRole("option", { name: "English" });
  const other = page.getByRole("option", { name: "Italiano" });
  await expect(selected).toHaveAttribute("aria-selected", "true");
  await expect(selected.locator(".dropdown__check")).toBeVisible();
  await expect(other.locator(".dropdown__check")).toHaveCount(0);
  await language.press("ArrowDown");
  await expect(other).toHaveClass(/dropdown__option--highlighted/);
  await expect(selected).not.toHaveClass(/dropdown__option--highlighted/);
  await expect(selected).toHaveAttribute("aria-selected", "true");
});
