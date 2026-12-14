import { readFile } from "node:fs/promises";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

async function downloadPdf(page: Page) {
  const [download] = await Promise.all([
    page.waitForEvent("download", { timeout: 10_000 }),
    page.getByRole("button", { name: "Download PDF" }).click(),
  ]);
  const pdf = await readFile(await download.path(), "latin1");
  expect(pdf).toMatch(/^%PDF-/);
  return {
    pageCount: [...pdf.matchAll(/\/Type \/Page\b/g)].length,
    links: [...pdf.matchAll(/\/Subtype \/Link\b[^\r\n]*/g)].map(([link]) => link),
    imageHeights: [...pdf.matchAll(/\/Subtype \/Image\s+\/Width \d+\s+\/Height (\d+)/g)].map(
      ([, height]) => Number(height),
    ),
  };
}

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.route(/https:\/\/fonts\.(googleapis|gstatic)\.com\//, (route) => route.abort());
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
});

test("keeps the same PDF pages and link boxes across zoom levels", async ({ page }) => {
  const zoom = page.locator(".preview-stage__zoom-value");
  await expect(zoom).toHaveText("100%");
  const baseline = await downloadPdf(page);
  expect(baseline.pageCount).toBeGreaterThan(0);
  expect(baseline.links.length).toBeGreaterThan(0);

  const zoomOut = page.getByRole("button", { name: "Zoom out" });
  await zoomOut.click();
  await zoomOut.click();
  await expect(zoom).toHaveText("50%");
  expect(await downloadPdf(page)).toEqual(baseline);

  const zoomIn = page.getByRole("button", { name: "Zoom in" });
  for (let step = 0; step < 4; step += 1) {
    await zoomIn.click();
  }
  await expect(zoom).toHaveText("150%");
  expect(await downloadPdf(page)).toEqual(baseline);
});

test("exports the same PDF from every mobile editing tab", async ({ page }) => {
  const baseline = await downloadPdf(page);
  await page.setViewportSize({ width: 375, height: 812 });

  const mobileNav = page.locator(".mobile-nav");
  for (const tab of ["Content", "Design", "Export"]) {
    await mobileNav.getByRole("button", { name: tab }).click();
    await expect(page.locator("#resume-preview")).toBeHidden();
    expect(await downloadPdf(page)).toEqual(baseline);
    await expect(page.locator("#resume-preview")).toBeHidden();
  }
  await mobileNav.getByRole("button", { name: "Preview" }).click();
  await expect(page.locator("#resume-preview")).toBeVisible();
  expect(await downloadPdf(page)).toEqual(baseline);
});

test("breaks before a line crossing the A4 boundary and keeps its link intact", async ({
  page,
}) => {
  const preview = page.locator("#resume-preview");
  const line = await preview.evaluate((element) => {
    const link = document.createElement("a");
    link.href = "https://example.com/pdf-page-break";
    link.textContent = "Keep this line together";
    const pageHeight = 1123;
    element.style.position = "relative";
    link.style.cssText = `position: absolute; top: ${pageHeight - 12}px; left: 20px; font: 20px/24px sans-serif`;
    element.append(link);

    const range = document.createRange();
    range.selectNodeContents(link);
    const offset = element.getBoundingClientRect().top;
    const { top, bottom } = range.getBoundingClientRect();
    return { top: top - offset, bottom: bottom - offset, pageHeight };
  });
  expect(line.top).toBeLessThan(line.pageHeight);
  expect(line.bottom).toBeGreaterThan(line.pageHeight);

  const pdf = await downloadPdf(page);
  expect(pdf.pageCount).toBe(2);
  expect(pdf.imageHeights).toHaveLength(2);
  expect(pdf.imageHeights[0]).toBeLessThanOrEqual(Math.floor(line.top * 2));
  expect(
    pdf.links.filter((link) => link.includes("https://example.com/pdf-page-break")),
  ).toHaveLength(1);
});

test("announces an export failure and lets the user dismiss it", async ({ page }) => {
  await page.locator("#resume-preview").evaluate((preview) => preview.removeAttribute("id"));
  await page.getByRole("button", { name: "Download PDF" }).click();

  const alert = page.locator(".app__export-error").getByRole("alert");
  await expect(alert).toBeVisible();
  await expect(alert).toHaveText("Could not export the PDF. Please try again.");
  const results = await new AxeBuilder({ page }).include('[role="alert"]').analyze();
  expect(results.violations).toEqual([]);
  await expect(page.getByRole("button", { name: "Download PDF" })).toBeEnabled();
  await page.getByRole("button", { name: "Dismiss" }).click();
  await expect(alert).toBeHidden();

  await page.getByRole("button", { name: "Settings" }).click();
  await page.getByRole("combobox", { name: "App language" }).click();
  await page.getByRole("option", { name: "Italiano" }).click();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Scarica PDF" }).click();
  await expect(alert).toHaveText("Impossibile esportare il PDF. Riprova.");
  await page.getByRole("button", { name: "Chiudi", exact: true }).click();
  await expect(alert).toBeHidden();
});
