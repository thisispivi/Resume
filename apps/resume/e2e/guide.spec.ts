import { expect, test } from "@playwright/test";

test("guides a blank resume step by step and lets the user jump to any step", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Start blank" }).click();
  const guide = page.getByRole("region", { name: "Step 1 of 7" });
  await expect(guide).toContainText("Start with your name and the job you want.");
  await expect(guide).toContainText("0 of 7 done");

  // Every field explains itself: the hint is read with the field and the example fills the box.
  const name = page.getByRole("textbox", { name: "Full name" });
  await expect(name).toHaveAccessibleDescription("Your full name as you want employers to see it.");
  await expect(name).toHaveAttribute("placeholder", "e.g. Jane Doe");

  await name.fill("Jane Doe");
  await page.getByRole("textbox", { name: "Job title" }).fill("Receptionist");
  const next = page.getByRole("region", { name: "Step 2 of 7" });
  await expect(next).toContainText("1 of 7 done");
  await next.getByRole("button", { name: "Add contact details" }).click();
  const contact = page.locator("#section-contact");
  await expect(contact).toHaveAttribute("open", "");
  await expect(contact.locator("summary")).toBeFocused();
  await expect(contact).toContainText("Add at least an email or a phone number.");

  // Any step opens from the list, in any order.
  await page.locator("summary", { hasText: "All steps" }).click();
  await page.getByRole("button", { name: /^Style/ }).click();
  await expect(page.getByRole("tab", { name: "Design" })).toHaveAttribute("aria-selected", "true");
  await page.getByRole("button", { name: /^Skills/ }).click();
  await expect(page.locator("#section-skills")).toHaveAttribute("open", "");
  await expect(page.getByRole("button", { name: /^Style.*Done$/ })).toBeVisible();
});
