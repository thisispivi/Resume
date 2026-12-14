import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.route(/https:\/\/fonts\.(googleapis|gstatic)\.com\//, (route) => route.abort());
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
});

test("dialogs close by Escape and backdrop while restoring focus and scroll", async ({ page }) => {
  await page.getByRole("tab", { name: "Export" }).click();
  await page.locator("summary:visible").filter({ hasText: "Danger zone" }).click();
  const trigger = page.getByRole("button", { name: "Reset everything", exact: true });
  await trigger.press("Enter");
  const modal = page.locator("dialog.modal:modal");
  await expect(modal).toBeVisible();
  await expect(page.locator("body")).toHaveCSS("overflow", "hidden");
  await expect(modal.getByRole("button", { name: "Cancel" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(modal.getByRole("button", { name: "Reset everything" })).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(modal.getByRole("button", { name: "Cancel" })).toBeFocused();

  await page.keyboard.press("Escape");
  const dismissed = page
    .locator("dialog.modal[aria-labelledby]")
    .filter({ hasText: "replace all" });
  await expect(dismissed).toBeHidden();
  await expect(trigger).toBeFocused();
  await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");

  await trigger.press("Enter");
  await expect(modal).toBeVisible();
  await page.mouse.click(4, 4);
  await expect(dismissed).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("finishes native dialog and dropdown exits without leaving a focusable surface", async ({
  page,
  browserName,
}) => {
  await page.getByRole("tab", { name: "Export" }).click();
  await page.locator("summary:visible").filter({ hasText: "Danger zone" }).click();
  await page.getByRole("button", { name: "Reset everything", exact: true }).press("Enter");
  const modal = page.locator("dialog.modal:modal");
  await expect(modal).toBeVisible();
  const dialogHandle = await modal.elementHandle();
  if (!dialogHandle) throw new Error("Missing dialog");
  await dialogHandle.evaluate(async (dialog) => {
    await Promise.all(dialog.getAnimations().map((animation) => animation.finished));
  });
  const exitFrames = await dialogHandle.evaluate(async (dialog) => {
    dialog.dispatchEvent(new Event("cancel", { cancelable: true }));
    await new Promise<void>((resume) => requestAnimationFrame(() => resume()));
    return dialog.getAnimations().map((animation) => animation.effect?.getTiming().duration);
  });
  if (browserName === "chromium") expect(exitFrames).toContain(150);
  await expect(modal).toHaveCount(0);

  const picker = page.getByRole("combobox", { name: "App language" });
  await picker.press("Enter");
  const options = page.getByRole("listbox", { name: "App language" });
  await expect(options).toBeVisible();
  await picker.press("Escape");
  await expect(options).toHaveCount(0);
  await expect(picker).toBeFocused();
});

test("reduced motion keeps dialogs and dropdowns stationary", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.getByRole("tab", { name: "Export" }).click();
  await page.locator("summary:visible").filter({ hasText: "Danger zone" }).click();
  await page.getByRole("button", { name: "Reset everything", exact: true }).press("Enter");
  const modal = page.locator("dialog.modal:modal");
  await expect(modal).toBeVisible();
  await expect(modal).toHaveCSS("transform", "none");
  await expect(modal).not.toHaveCSS("transition-property", /transform/);
  await page.keyboard.press("Escape");

  const picker = page.getByRole("combobox", { name: "App language" });
  await picker.press("Enter");
  const options = page.getByRole("listbox", { name: "App language" });
  await expect(options).toHaveCSS("transform", "none");
  await expect(options).not.toHaveCSS("transition-property", /transform/);
});
