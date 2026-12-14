import { readFile } from "node:fs/promises";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.route(/https:\/\/fonts\.(googleapis|gstatic)\.com\//, (route) => route.abort());
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
});

test("reaches both page edges after zooming, and fits the initial mobile preview", async ({
  page,
}) => {
  const scroller = page.locator(".preview-stage__scroll");
  const zoomIn = page.getByRole("button", { name: "Zoom in" });
  await zoomIn.click();
  await zoomIn.click();
  const widestPage = scroller.locator("#resume-preview");
  const measurements = await scroller.evaluate((scroll, preview) => {
    const page = scroll.querySelector(preview);
    if (!page) throw new Error("Missing resume preview");
    scroll.scrollLeft = 0;
    const minLeft = page.getBoundingClientRect().left - scroll.getBoundingClientRect().left;
    scroll.scrollLeft = scroll.scrollWidth;
    const maxRight = scroll.getBoundingClientRect().right - page.getBoundingClientRect().right;
    return { minLeft, maxRight };
  }, "#resume-preview");
  expect(measurements.minLeft).toBeGreaterThanOrEqual(0);
  expect(measurements.maxRight).toBeGreaterThanOrEqual(0);
  await expect(widestPage).toBeVisible();

  await page.getByRole("button", { name: "Zoom out" }).click();
  await page.getByRole("button", { name: "Zoom out" }).click();
  await page.setViewportSize({ width: 375, height: 812 });
  await page.getByRole("button", { name: "Preview", exact: true }).click();
  await expect
    .poll(() => scroller.evaluate((node) => node.scrollWidth - node.clientWidth))
    .toBeLessThanOrEqual(1);
});

test("passes axe text contrast and exports light and dark resumes", async ({ page }) => {
  const selectors = [
    ".workspace__tab",
    ".preview-stage__zoom-value",
    ".preview-stage__pages",
    ".preview-stage__guide-label",
    ".resume-entry__date",
    ".resume-entry__detail",
    ".resume-entry__link",
    ".content-panel__photo-actions .btn--ghost",
  ].join(", ");
  for (const dark of [false, true]) {
    if (dark) {
      await page.getByRole("button", { name: "Settings" }).click();
      await page.getByRole("switch", { name: "Dark mode" }).click();
      await page.keyboard.press("Escape");
      await page.getByRole("tab", { name: "Design" }).click();
      await page.getByRole("switch", { name: "Dark resume" }).click();
      await page.getByRole("tab", { name: "Content" }).click();
    }

    const { violations } = await new AxeBuilder({ page })
      .include(selectors)
      .withRules(["color-contrast"])
      .analyze();
    expect(
      violations.flatMap(({ nodes }) =>
        nodes.map(({ failureSummary, target }) => ({ failureSummary, target })),
      ),
    ).toEqual([]);

    const download = page.waitForEvent("download", { timeout: 10_000 });
    await page.getByRole("button", { name: "Download PDF" }).click();
    expect(await readFile(await (await download).path(), "latin1")).toMatch(/^%PDF-/);
  }
});

test("keeps dark-mode tab and selection indicators visible across all palettes", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Settings" }).click();
  await page.getByRole("switch", { name: "Dark mode" }).click();
  await page.keyboard.press("Escape");
  await page.getByRole("tab", { name: "Design" }).click();
  await page.mouse.move(0, 0);
  const swatches = page.locator(".palette-picker .swatch");
  await expect(swatches).toHaveCount(55);

  for (const swatch of await swatches.all()) {
    await swatch.evaluate((button) => {
      if (button instanceof HTMLButtonElement) button.click();
    });
    const ratios = await page.evaluate(() => {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 1;
      const context = canvas.getContext("2d", { willReadFrequently: true });
      const tab = document.querySelector(".workspace__tab--active");
      const card = document.querySelector(".template-gallery__card--active");
      const tabs = document.querySelector(".workspace__tabs");
      if (!context || !tab || !card || !tabs) throw new Error("Missing indicator");

      const luminance = (color: string) => {
        context.clearRect(0, 0, 1, 1);
        context.fillStyle = color;
        context.fillRect(0, 0, 1, 1);
        const rgb = [...context.getImageData(0, 0, 1, 1).data].slice(0, 3);
        const channels = rgb.map((byte) => {
          const value = byte / 255;
          return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
      };
      const background = luminance(getComputedStyle(tabs).backgroundColor);
      return [
        getComputedStyle(tab, "::after").backgroundColor,
        getComputedStyle(card).borderTopColor,
      ].map((color) => (luminance(color) + 0.05) / (background + 0.05));
    });
    for (const ratio of ratios) {
      expect(ratio, (await swatch.getAttribute("aria-label")) ?? "").toBeGreaterThanOrEqual(3);
    }
  }
});
