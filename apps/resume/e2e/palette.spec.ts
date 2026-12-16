import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import { printPdf } from "./printPdf";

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
    await printPdf(page);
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

test("saves, edits, exports, imports and deletes a custom palette", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
  await page.getByRole("tab", { name: "Design" }).click();
  const executive = page.getByRole("button", { name: "Executive", exact: true });
  await executive.click();
  // Typing before the palette has applied would be overwritten by it.
  await expect(executive).toHaveAttribute("aria-pressed", "true");
  await page.locator("summary", { hasText: "Custom colors" }).click();

  // A light primary under white header text is flagged.
  await page.locator("#color-primary").fill("#f2d16b");
  const warnings = page.locator(".theme-customizer__warning");
  await expect(warnings).toHaveCount(1);
  await expect(warnings).toContainText("White text on the primary color is hard to read");
  await page.locator("#color-primary").fill("#203040");
  await expect(warnings).toHaveCount(0);

  const save = page.getByRole("button", { name: "Save palette" });
  await expect(save).toBeDisabled();
  await page.getByLabel("Palette name").fill("Harbor");
  await save.click();
  const custom = page.locator(".palette-picker__group").filter({ hasText: "Your palettes" });
  const swatch = custom.getByRole("button", { name: "Harbor" });
  await expect(swatch).toHaveAttribute("aria-pressed", "true");

  // Edits go to the selected palette and survive a reload.
  await page.getByLabel("Palette name").fill("Harbor night");
  await page.locator("#color-accent").fill("#e0a030");
  await page.reload();
  await page.getByRole("tab", { name: "Design" }).click();
  await page.locator("summary", { hasText: "Custom colors" }).click();
  await expect(custom.getByRole("button", { name: "Harbor night" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.locator("#color-accent")).toHaveValue("#e0a030");

  await page.getByRole("tab", { name: "Export", exact: true }).click();
  await page.locator("summary:visible").filter({ hasText: "Advanced" }).click();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Save a backup file" }).click();
  const exported: unknown = JSON.parse(await readFile(await (await download).path(), "utf8"));
  expect(exported).toMatchObject({
    _palettes: [{ name: "Harbor night", colors: { primary: "#203040", accent: "#e0a030" } }],
  });

  await page.getByRole("tab", { name: "Design" }).click();
  await page.getByRole("button", { name: "Delete palette" }).click();
  await expect(custom).toHaveCount(0);

  // Importing the exported file brings the palette back.
  await page.getByRole("tab", { name: "Export", exact: true }).click();
  await expect(page.getByRole("tabpanel", { name: "Export" })).toBeVisible();
  await page.getByLabel("Open a backup file").setInputFiles({
    name: "resume-data.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(exported)),
  });
  await page
    .getByRole("dialog", { name: "Open backup" })
    .getByRole("button", { name: "Open backup" })
    .click();
  await page.getByRole("tab", { name: "Design" }).click();
  await expect(custom.getByRole("button", { name: "Harbor night" })).toBeVisible();
});

test("keeps unsaved custom colors unselected from the built-in palettes after a reload", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
  await page.getByRole("tab", { name: "Design" }).click();
  await page.getByRole("button", { name: "Executive", exact: true }).click();
  await page.locator("summary", { hasText: "Custom colors" }).click();
  await page.locator("#color-accent").fill("#e0a030");
  const pressed = page.locator(".palette-picker [aria-pressed='true']");
  await expect(pressed).toHaveCount(0);

  await page.reload();
  await page.getByRole("tab", { name: "Design" }).click();
  await expect(pressed).toHaveCount(0);
  await page.locator("summary", { hasText: "Custom colors" }).click();
  await expect(page.locator("#color-accent")).toHaveValue("#e0a030");
});
test("renders palette swatches as three separate round dots", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
  await page.getByRole("tab", { name: "Design" }).click();
  const swatch = page.locator(".palette-picker .swatch").first();
  const dots = swatch.locator(".swatch__segment");
  await expect(dots).toHaveCount(3);
  await expect(swatch).toHaveCSS("height", "32px");
  const colors = await dots.evaluateAll((elements) =>
    elements.map((element) => getComputedStyle(element).backgroundColor),
  );
  expect(new Set(colors).size).toBe(3);
  // A round, whole dot has no straight color-to-color edge to smear.
  await expect(dots.first()).toHaveCSS("border-radius", /^\d+(\.\d+)?px$/);
  await swatch.hover();
  await expect(swatch).toHaveCSS("transform", "none");
  await page.locator("summary").filter({ hasText: "Custom colors" }).click();
  const fieldPositions = await page
    .locator(".color-input__field")
    .evaluateAll((fields) => fields.map((field) => field.getBoundingClientRect().left));
  expect(Math.max(...fieldPositions) - Math.min(...fieldPositions)).toBeLessThan(1);
});

test("picks a custom color with the picker and the hex field", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
  await page.getByRole("tab", { name: "Design" }).click();
  await page.locator("summary", { hasText: "Custom colors" }).click();

  const hex = page.locator("#color-primary");
  await page.getByRole("button", { name: "Pick Primary" }).click();
  await expect(page.locator("#color-primary-picker")).toBeVisible();
  const before = await hex.inputValue();
  await page
    .locator("#color-primary-picker .react-colorful__hue .react-colorful__interactive")
    .press("ArrowRight");
  await expect(hex).not.toHaveValue(before);

  // A half-typed value is kept while typing and never reaches the resume.
  await hex.fill("#12");
  await expect(hex).toHaveValue("#12");
  await hex.fill("#123456");
  await expect(hex).toHaveValue("#123456");
  await hex.blur();
  await expect(hex).toHaveValue("#123456");
});
