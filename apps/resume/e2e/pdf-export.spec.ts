import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import { printPdf } from "./printPdf";

const POINTS_PER_PIXEL = 0.75;
const A4_HEIGHT_PT = 841.92;

/** Page count and every link with its box, read from the printed PDF. */
async function printedLayout(page: Page) {
  const { pdf } = await printPdf(page);
  return {
    pageCount: [...pdf.matchAll(/\/Type \/Page\b/g)].length,
    links: [
      ...pdf.matchAll(/\/Subtype \/Link\s+[\s\S]*?\/Rect \[([^\]]+)\][\s\S]*?\/URI \(([^)]*)\)/g),
    ].map(([, rect, href]) => ({ href, rect: rect.split(/\s+/).map(Number) })),
  };
}

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
});

test("keeps the same PDF pages and link boxes across zoom levels", async ({ page }) => {
  const zoom = page.locator(".preview-stage__zoom-value");
  await expect(zoom).toHaveText("100%");
  const baseline = await printedLayout(page);
  expect(baseline.pageCount).toBeGreaterThan(0);
  expect(baseline.links.length).toBeGreaterThan(0);

  const zoomOut = page.getByRole("button", { name: "Zoom out" });
  await zoomOut.click();
  await zoomOut.click();
  await expect(zoom).toHaveText("50%");
  expect(await printedLayout(page)).toEqual(baseline);

  const zoomIn = page.getByRole("button", { name: "Zoom in" });
  for (let step = 0; step < 4; step += 1) {
    await zoomIn.click();
  }
  await expect(zoom).toHaveText("150%");
  expect(await printedLayout(page)).toEqual(baseline);
});

test("exports the same PDF from every mobile editing tab", async ({ page }) => {
  // Five full exports; on main it already ran close to the default timeout.
  test.slow();
  const baseline = await printedLayout(page);
  await page.setViewportSize({ width: 375, height: 812 });

  const mobileNav = page.locator(".mobile-nav");
  for (const tab of ["Content", "Design", "Export"]) {
    await mobileNav.getByRole("button", { name: tab }).click();
    await expect(page.locator("#resume-preview")).toBeHidden();
    expect(await printedLayout(page)).toEqual(baseline);
    await expect(page.locator("#resume-preview")).toBeHidden();
  }
  await mobileNav.getByRole("button", { name: "Preview" }).click();
  await expect(page.locator("#resume-preview")).toBeVisible();
  expect(await printedLayout(page)).toEqual(baseline);
});

test("breaks where the preview guide shows, moving a crossing line whole with its link", async ({
  page,
}) => {
  // A line across the first page's lower margin, with more content after it.
  const firstBreak = 1123 - 36;
  await page.locator("#resume-preview").evaluate((element, lineTop) => {
    const spacer = document.createElement("div");
    spacer.style.flex = "none";
    spacer.style.height = `${String(lineTop)}px`;
    const link = document.createElement("a");
    link.href = "https://example.com/pdf-page-break";
    link.textContent = "Keep this line together";
    link.style.cssText = "display: block; font: 20px/24px sans-serif";
    const more = document.createElement("div");
    more.style.height = "200px";
    element.replaceChildren(spacer, link, more);
  }, firstBreak - 12);
  const guides = page.locator(".preview-stage__guide");
  await expect(guides).toHaveCount(1);
  await expect(guides).toHaveCSS("top", `${String(firstBreak)}px`);
  await expect(page.locator(".preview-stage__pages")).toHaveText("2 pages");

  const pdf = await printedLayout(page);
  expect(pdf.pageCount).toBe(2);
  const links = pdf.links.filter(({ href }) => href === "https://example.com/pdf-page-break");
  expect(links).toHaveLength(1);
  const [, bottom, , top] = links[0].rect;
  // The whole line moved to the second page, right below its top margin.
  expect(top - bottom).toBeCloseTo(24 * POINTS_PER_PIXEL, 0);
  expect(top).toBeCloseTo(A4_HEIGHT_PT - 36 * POINTS_PER_PIXEL, 0);
});

test("prints selectable text in the resume fonts and names the file after the resume", async ({
  page,
}) => {
  const name = (await page.locator("#resume-preview h1").innerText()).trim();
  const { pdf, title } = await printPdf(page);
  expect(title).toBe(`${name.replace(/\s+/g, "_")}_Resume`);
  // Embedded fonts with Unicode maps make the text selectable and searchable.
  expect(pdf).toContain("/Type /Font");
  expect(pdf).toContain("/ToUnicode");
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
  await page.getByRole("button", { name: "Dismiss", exact: true }).click();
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

test("prints Receipt on as many pages as the preview shows", async ({ page }) => {
  await page.getByRole("tab", { name: "Design" }).click();
  const receipt = page.locator(".template-gallery__card", { hasText: "Receipt" });
  await receipt.click();
  await expect(receipt).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#resume-preview .tpl--receipt")).toBeVisible();
  const firstBreak = 1123 - 36;
  const twoPages = firstBreak + (1123 - 72);
  // A line crossing the first break is pushed whole onto page two, so the
  // printed resume grows past the height the preview counts pages from.
  await page.locator("#resume-preview").evaluate(
    (preview: HTMLElement, [lineTop, total]) => {
      const body = preview.querySelector<HTMLElement>(".tpl__body");
      if (!body) throw new Error("Receipt has no body");
      const scale = preview.getBoundingClientRect().width / preview.offsetWidth;
      const bodyTop =
        (body.getBoundingClientRect().top - preview.getBoundingClientRect().top) / scale;
      const spacer = document.createElement("div");
      spacer.style.height = `${String(lineTop - bodyTop)}px`;
      const line = document.createElement("div");
      line.style.cssText = "height: 60px; break-inside: avoid";
      const tail = document.createElement("div");
      // The body lays its sections out as a flex row; one block keeps them stacked.
      const column = document.createElement("div");
      column.style.width = "100%";
      column.append(spacer, line, tail);
      body.replaceChildren(column);
      // Fill the rest so the preview ends just inside page two.
      tail.style.height = `${String(total - preview.scrollHeight)}px`;
    },
    [firstBreak - 55, twoPages - 30],
  );
  await expect(page.locator(".preview-stage__pages")).toHaveText("2 pages");
  expect((await printedLayout(page)).pageCount).toBe(2);
});
