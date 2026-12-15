import { expect, test } from "@playwright/test";

test("accordion hover tints the header and marker without underlining the title", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();

  const summary = page.locator(".collapsible__summary").nth(1);
  const title = summary.locator(".collapsible__title");
  const marker = summary.locator(".collapsible__marker");
  const background = await summary.evaluate((element) => getComputedStyle(element).backgroundColor);
  const color = await marker.evaluate((element) => getComputedStyle(element).color);
  await summary.hover();
  await expect(summary).not.toHaveCSS("background-color", background);
  await expect(marker).not.toHaveCSS("color", color);
  await expect(title).toHaveCSS("text-decoration-line", "none");
});

test("an open accordion section keeps a distinct header and border", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();

  const section = page.locator(".collapsible").nth(1);
  const closedBorder = await section.evaluate((element) => getComputedStyle(element).borderColor);
  await section.locator(".collapsible__summary").click();
  await expect(section).toHaveJSProperty("open", true);
  await expect(section).not.toHaveCSS("border-color", closedBorder);
  await page.mouse.move(0, 0);
  await expect(section.locator(".collapsible__summary")).not.toHaveCSS(
    "background-color",
    "rgba(0, 0, 0, 0)",
  );
});
