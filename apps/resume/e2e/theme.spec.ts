import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { settle } from "./settle";
import type { Page } from "@playwright/test";

async function contrastViolations(page: Page) {
  // Text read mid-fade has lower contrast than the text the user ends up with.
  await page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((animation) => animation.effect?.getTiming().iterations !== Infinity)
        .map((animation) => animation.finished.catch(() => undefined)),
    ),
  );
  const { violations } = await new AxeBuilder({ page })
    .withRules(["color-contrast"])
    // The resume page follows the user's palette, not the builder theme.
    .exclude(".preview-stage__scroll")
    .analyze();
  return violations.flatMap(({ nodes }) => nodes.map(({ target }) => target.join(" ")));
}

test.beforeEach(async ({ page }) => {
  await page.route(/https:\/\/fonts\.(googleapis|gstatic)\.com\//, (route) => route.abort());
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
});

for (const theme of ["light", "dark"] as const) {
  test(`builder text passes AA contrast in the ${theme} theme`, async ({ page }) => {
    if (theme === "dark") {
      await page.getByRole("button", { name: "Settings" }).click();
      await page.getByRole("switch", { name: "Dark mode" }).click();
      await page.keyboard.press("Escape");
    }
    await expect(page.locator("html")).toHaveAttribute("data-theme", theme);

    for (const tab of ["Content", "Design", "Export"]) {
      await page.getByRole("tab", { name: tab }).click();
      await page.getByRole("tabpanel", { name: tab }).locator("summary").first().waitFor();
      await settle(page);
      expect(await contrastViolations(page)).toEqual([]);
    }
  });
}

test("the builder accent stays the same whatever palette the resume uses", async ({ page }) => {
  const button = page.getByRole("button", { name: "Upload photo" });
  const accent = await button.evaluate((element) => getComputedStyle(element).color);

  await page.getByRole("tab", { name: "Design" }).click();
  await page.locator(".swatch:not(.swatch--active)").first().click();
  await expect(page.locator(".swatch--active")).toHaveCount(1);

  await page.getByRole("tab", { name: "Content" }).click();
  await expect(button).toHaveCSS("color", accent);
});
