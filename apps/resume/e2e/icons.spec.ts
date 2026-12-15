import { expect, test } from "@playwright/test";

test("gives every tab and section an icon and names every icon-only button", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();

  for (const name of ["Content", "Design", "Export"]) {
    const tab = page.getByRole("tab", { name });
    await expect(tab.locator("svg.icon")).toHaveCount(1);
    await tab.click();
    const summaries = page.getByRole("tabpanel", { name }).locator(".collapsible__summary");
    await expect(summaries).not.toHaveCount(0);
    for (const summary of await summaries.all()) {
      await expect(summary.locator("svg.collapsible__icon")).toHaveCount(1);
    }
  }

  await page.getByRole("tab", { name: "Content" }).click();
  await page.locator("summary").filter({ hasText: "Experience" }).first().click();

  const unnamed = await page.locator("button:visible").evaluateAll((buttons) =>
    buttons
      .filter((button) => !button.textContent.trim())
      .filter(
        (button) => !button.getAttribute("aria-label") || !button.getAttribute("data-tooltip"),
      )
      .map((button) => button.outerHTML.slice(0, 120)),
  );
  expect(unnamed).toEqual([]);
});
