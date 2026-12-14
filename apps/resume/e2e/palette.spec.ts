import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

test("Creative paints its fact panel with the palette in both resume modes", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
  await page.getByRole("tab", { name: "Design" }).click();
  await page.locator(".template-gallery__grid").getByRole("button", { name: "Creative" }).click();
  const panel = page.locator("#resume-preview .tpl__aside");
  await expect(panel).toHaveCSS("background-color", "rgb(23, 32, 42)");
  await page.getByRole("button", { name: "Gallery", exact: true }).click();
  await expect(panel).toHaveCSS("background-color", "rgb(38, 34, 58)");

  const mode = page.getByRole("switch", { name: "Dark resume" });
  for (const dark of [false, true]) {
    if (dark) await mode.click();
    await expect(panel).toHaveCSS("background-color", "rgb(38, 34, 58)");
    const download = page.waitForEvent("download", { timeout: 10_000 });
    await page.getByRole("button", { name: "Download PDF" }).click();
    expect(await readFile(await (await download).path(), "latin1")).toMatch(/^%PDF-/);
  }
  await page.getByRole("button", { name: "Timeline", exact: true }).click();
  const heading = page.locator("#resume-preview h1");
  await expect(heading).toHaveCSS("color", "rgb(226, 232, 240)");
  await mode.click();
  await expect(heading).toHaveCSS("color", "rgb(17, 24, 39)");
});

test("lists the palettes a template suggests first, without repeating them", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
  await page.getByRole("tab", { name: "Design" }).click();
  await page.getByRole("button", { name: "Terminal", exact: true }).click();
  const groups = page.locator(".palette-picker__group");
  await expect(groups.first()).toContainText("Suggested for this template");
  const suggested = groups.first().locator(".swatch");
  await expect(suggested).toHaveCount(3);
  for (const name of ["Midnight Neon", "Neon Void", "Graphite Lime"]) {
    await expect(page.getByRole("button", { name, exact: true })).toHaveCount(1);
  }
});
