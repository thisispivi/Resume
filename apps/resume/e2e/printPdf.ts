import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";

/**
 * Clicks the download button and returns the PDF that "Save as PDF" in the
 * print dialog would write, as Latin-1 text, with the title it would be named by.
 */
export async function printPdf(page: Page, button = "Download PDF") {
  await page.evaluate(() => {
    window.print = () => {
      document.documentElement.dataset.printedTitle = document.title;
    };
  });
  const title = await page.title();
  await page.getByRole("button", { name: button }).click();
  const root = page.locator("html");
  await expect(root).toHaveAttribute("data-printed-title");
  const printedTitle = (await root.getAttribute("data-printed-title")) ?? "";
  const pdf = (await page.pdf({ preferCSSPageSize: true })).toString("latin1");
  await page.evaluate(() => {
    delete document.documentElement.dataset.printedTitle;
    window.dispatchEvent(new Event("afterprint"));
  });
  await expect(page).toHaveTitle(title);
  expect(pdf).toMatch(/^%PDF-/);
  return { pdf, title: printedTitle };
}
