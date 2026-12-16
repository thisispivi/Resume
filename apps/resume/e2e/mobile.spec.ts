import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 390, height: 844 } });

test("keeps dialogs rounded with side margins on a phone", async ({ page }) => {
  await page.goto("/");
  const box = await page.locator("dialog.modal[open]").boundingBox();
  expect(box?.x).toBeGreaterThanOrEqual(16);
  expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(374);
  await expect(page.locator("dialog.modal[open]")).not.toHaveCSS("border-radius", "0px");
});

test("lays custom color labels above their controls and keeps row actions tappable", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
  await page.locator(".mobile-nav").getByRole("button", { name: "Design" }).click();
  await page
    .getByRole("navigation", { name: "Sections" })
    .getByRole("button", { name: /^Custom colors/ })
    .click();
  const label = await page.locator(".color-input__label").first().boundingBox();
  const swatch = await page.locator(".color-input__swatch").first().boundingBox();
  expect(label?.width).toBeGreaterThan(100);
  expect((label?.y ?? 0) + (label?.height ?? 0)).toBeLessThanOrEqual(swatch?.y ?? 0);

  await page.locator(".mobile-nav").getByRole("button", { name: "Content" }).click();
  await page
    .getByRole("navigation", { name: "Sections" })
    .getByRole("button", { name: /^Contact/ })
    .click();
  const action = await page.getByRole("button", { name: "Move up" }).first().boundingBox();
  // Subpixel layout can report a hair under 44.
  expect(action?.height).toBeGreaterThan(43.9);
});

test("shows one navigation bar with 48px targets and no duplicate tabs", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
  await expect(page.getByRole("tab", { name: "Design" })).toBeHidden();
  const nav = page.locator(".mobile-nav");
  for (const name of ["Content", "Design", "Export", "Preview"]) {
    const box = await nav.getByRole("button", { name }).boundingBox();
    expect(box?.height).toBeGreaterThanOrEqual(48);
  }
  const header = await page.locator(".navbar").boundingBox();
  const bar = await nav.boundingBox();
  expect((header?.height ?? 0) + (bar?.height ?? 0)).toBeLessThanOrEqual(120);
  await nav.getByRole("button", { name: "Design" }).click();
  await expect(nav.getByRole("button", { name: "Design" })).toHaveAttribute("aria-current", "true");
});

test("shows one section at a time on a phone and jumps through them on desktop", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
  const rail = page.getByRole("navigation", { name: "Sections" });
  await expect(page.locator("#section-basics")).toBeVisible();
  await expect(page.locator("#section-experience")).toBeHidden();

  await rail.getByRole("button", { name: /^Experience/ }).click();
  await expect(page.locator("#section-experience")).toBeVisible();
  await expect(page.locator("#section-basics")).toBeHidden();
  await expect(rail.getByRole("button", { name: /^Experience/ })).toHaveAttribute(
    "aria-current",
    "location",
  );

  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(page.locator("#section-basics")).toBeVisible();
  await rail.getByRole("button", { name: /^Skills/ }).click();
  await expect(page.locator("#section-skills")).toHaveJSProperty("open", true);
  await expect(page.locator("#section-skills")).toBeInViewport();
});

test("keeps the progress ring in the header on phones, clear of content", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/");
  await page.getByRole("button", { name: "Start blank" }).click();
  const ring = await page.getByRole("button", { name: /Your progress/ }).boundingBox();
  const header = await page.getByRole("banner").boundingBox();
  const download = await page.getByRole("button", { name: "Download PDF" }).boundingBox();
  expect((ring?.y ?? 0) + (ring?.height ?? 0)).toBeLessThanOrEqual(header?.height ?? 0);
  expect((download?.x ?? 0) + (download?.width ?? 0)).toBeLessThanOrEqual(ring?.x ?? 0);
  await page.getByRole("button", { name: /Your progress/ }).click();
  await expect(page.getByRole("button", { name: "Minimize" })).toBeInViewport();
});

test("lets the section rail scroll away on short screens", async ({ page }) => {
  await page.setViewportSize({ width: 640, height: 400 });
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
  const rail = page.getByRole("navigation", { name: "Sections" });
  await expect(rail).toBeInViewport();
  await page.locator(".workspace__content:not([hidden])").evaluate((node) => node.scrollBy(0, 400));
  await expect(rail).not.toBeInViewport();
});

test.describe("on a touch screen", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

  test("gives the template filters a 44px target", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Edit the example" }).click();
    await page.getByRole("button", { name: "Design", exact: true }).click();
    const chip = await page.getByRole("button", { name: "ATS-friendly" }).boundingBox();
    // Subpixel layout can report a hair under 44.
    expect(chip?.height).toBeGreaterThan(43.9);
  });
});

test("picks one section at a time from the chips on every tab of a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
  for (const [tab, chip] of [
    ["Content", "Languages"],
    ["Design", "Font"],
    ["Export", "Start over"],
  ]) {
    await page.getByRole("button", { name: tab, exact: true }).click();
    const panel = page.locator(".workspace__content:not([hidden])");
    await panel
      .getByRole("navigation", { name: "Sections" })
      .getByRole("button", { name: new RegExp(`^${chip}`) })
      .click();
    await expect(panel.getByRole("region", { name: chip })).toBeVisible();
    await expect(panel.locator(".collapsible:visible")).toHaveCount(1);
    await expect(panel.locator("summary:visible").filter({ hasText: chip })).toHaveCount(0);
  }
});
