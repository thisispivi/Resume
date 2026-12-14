import { expect, test } from "@playwright/test";
import type { Locator, Page } from "@playwright/test";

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

  await page.getByRole("button", { name: "Settings" }).click();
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

  await page.getByRole("button", { name: "Settings" }).click();
  const picker = page.getByRole("combobox", { name: "App language" });
  await picker.press("Enter");
  const options = page.getByRole("listbox", { name: "App language" });
  await expect(options).toHaveCSS("transform", "none");
  await expect(options).not.toHaveCSS("transition-property", /transform/);
});

/** Clicks a control and returns the transform keyframes running on every entry row a frame later. */
async function rowTransformsAfterClick(page: Page, button: Locator) {
  return button.evaluate(async (control) => {
    if (!(control instanceof HTMLElement)) throw new Error("Not a button");
    const list = control.closest(".entry-list");
    if (!list) throw new Error("Missing entry list");
    await Promise.all(list.getAnimations({ subtree: true }).map((animation) => animation.finished));
    control.click();
    await new Promise<void>((resume) => requestAnimationFrame(() => resume()));
    return [...list.querySelectorAll(".entry-list__item")].flatMap((row) =>
      row
        .getAnimations()
        .flatMap((animation) =>
          animation.effect instanceof KeyframeEffect ? animation.effect.getKeyframes() : [],
        )
        .map((frame) => frame.transform),
    );
  });
}

test("entry rows slide when reordered and only fade under reduced motion", async ({ page }) => {
  await page.locator("summary:visible").filter({ hasText: "Experience" }).click();
  const moveDown = page.getByRole("button", { name: "Move down" }).first();
  const moved = await rowTransformsAfterClick(page, moveDown);
  expect(moved.some((transform) => typeof transform === "string" && transform !== "none")).toBe(
    true,
  );

  await page.emulateMedia({ reducedMotion: "reduce" });
  const still = await rowTransformsAfterClick(page, moveDown);
  expect(still.filter((transform) => transform !== undefined)).toEqual([]);
});

test("disclosures animate their height and stay instant under reduced motion", async ({ page }) => {
  const section = page.locator("details.collapsible:visible").first();
  const contentTransition = () =>
    section.evaluate(
      (details) => getComputedStyle(details, "::details-content").transitionProperty,
    );
  expect(await contentTransition()).toContain("block-size");

  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(await contentTransition()).not.toContain("block-size");
});

test("template, palette and theme switches crossfade while typing never does", async ({ page }) => {
  await page.evaluate(() => {
    const start = document.startViewTransition.bind(document);
    Object.assign(window, { viewTransitions: 0 });
    document.startViewTransition = (update) => {
      Object.assign(window, {
        viewTransitions: Number(Reflect.get(window, "viewTransitions")) + 1,
      });
      return start(update);
    };
  });
  const count = () => page.evaluate(() => Number(Reflect.get(window, "viewTransitions")));

  await page.getByRole("textbox").first().fill("Motion check");
  expect(await count()).toBe(0);

  await page.getByRole("tab", { name: "Design" }).click();
  const afterTab = await count();
  await page
    .locator(".template-gallery__card:not(.template-gallery__card--active)")
    .first()
    .click();
  await expect.poll(count).toBeGreaterThan(afterTab);

  const afterTemplate = await count();
  await page.getByRole("button", { name: "Settings" }).click();
  await page.getByRole("switch", { name: "Dark mode" }).click();
  await expect.poll(count).toBeGreaterThan(afterTemplate);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});
