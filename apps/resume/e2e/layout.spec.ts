import { expect, test } from "@playwright/test";

for (const viewport of [
  { width: 720, height: 450 },
  { width: 844, height: 390 },
]) {
  test(`never scrolls sideways at ${viewport.width}x${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/");
    await page.getByRole("button", { name: "Edit the example" }).click();
    await expect(page.getByLabel("Full name")).toBeVisible();
    const overflow = () =>
      page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(await overflow()).toBeLessThanOrEqual(0);
  });
}

test("brings every section chip within reach of the mouse", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
  const rail = page.getByRole("navigation", { name: "Sections" });
  const last = rail.getByRole("button", { name: /Custom sections/ });
  await expect(last).not.toBeInViewport({ ratio: 0.9 });

  const more = page.getByRole("button", { name: "More sections" });
  await expect(async () => {
    await more.click({ timeout: 500 });
    await expect(more).toHaveCount(0, { timeout: 500 });
  }).toPass();
  await expect(last).toBeInViewport({ ratio: 0.9 });
  await expect(page.getByRole("button", { name: "Earlier sections" })).toBeVisible();
});

test("keeps the active section chip in view while the editor scrolls", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
  const rail = page.getByRole("navigation", { name: "Sections" });
  await page.locator(".workspace__content:visible").evaluate((scroller) => {
    scroller.scrollTop = scroller.scrollHeight;
  });
  await expect(rail.locator("[aria-current]")).not.toHaveText(/Basics/);
  await expect(rail.locator("[aria-current]")).toBeInViewport({ ratio: 0.9 });
});

test("keeps Tab inside an open date calendar", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
  const experience = page.locator("#section-experience");
  await experience.locator("summary").first().click();
  await experience.locator(".entry-list__summary").first().click();
  await experience
    .getByRole("button", { name: "Open the calendar for Start" })
    .first()
    .press("Enter");
  const calendar = page.locator(".date-field__content");
  await expect(calendar).toBeVisible();
  await expect(calendar.locator(":focus")).toHaveCount(1);
  for (const key of ["Tab", "Shift+Tab"]) {
    for (let presses = 0; presses < 8; presses++) {
      await page.keyboard.press(key);
      expect(await calendar.evaluate((element) => element.contains(document.activeElement))).toBe(
        true,
      );
    }
  }
});

for (const width of [1280, 390]) {
  test(`focuses the first field of a new entry at ${width} pixels`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    await page.getByRole("button", { name: "Edit the example" }).click();
    if (width < 800) {
      await page.getByRole("button", { name: "Experience" }).first().click();
    }
    const experience = page.locator("#section-experience");
    if (width >= 800) await experience.locator("summary").first().click();
    await experience.getByRole("button", { name: "Add Role" }).click();
    const first = experience.locator(".entry-list__body").last().locator("input").first();
    await expect(first).toBeFocused();
    await expect(first).toBeInViewport();
  });
}
