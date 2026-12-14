import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

test("Creative tags follow the palette in both resume modes", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
  await page.getByRole("tab", { name: "Design" }).click();
  await page.getByRole("button", { name: "Creative", exact: true }).click();
  const tag = page.locator("#resume-preview .resume-tag").first();
  await expect(tag).toHaveCSS("background-color", "rgba(23, 32, 42, 0.12)");
  await page.getByRole("button", { name: "Gallery", exact: true }).click();
  await expect(tag).toHaveCSS("background-color", "rgba(38, 34, 58, 0.12)");

  const mode = page.getByRole("switch", { name: "Dark resume" });
  for (const dark of [false, true]) {
    if (dark) await mode.click();
    await expect(tag).toHaveCSS("background-color", "rgba(38, 34, 58, 0.12)");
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
