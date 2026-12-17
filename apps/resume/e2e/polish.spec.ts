import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("prints no stray colon or empty heading for blank fields", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      "resume-builder-state-v3",
      JSON.stringify({
        templateId: "classic",
        resumeDataMap: {
          "en-US": {
            name: "Example",
            jobTitle: "Engineer",
            skills: [{ category: "", items: ["React", "CSS"] }],
            awards: [{ title: "", issuer: "Example Institute" }],
          },
        },
      }),
    );
  });
  await page.goto("/");
  const preview = page.locator("#resume-preview");
  await expect(preview.getByText("React, CSS")).toBeVisible();
  await expect(preview.getByText("Example Institute")).toBeVisible();
  await expect(preview.getByText(":", { exact: true })).toHaveCount(0);
  await expect(preview.locator("h3:empty")).toHaveCount(0);
});

test("explains a rejected color and an empty template search", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
  await page.getByRole("tab", { name: "Design" }).click();

  await page.getByLabel("Search templates").fill("zzzz");
  await expect(page.getByText("No template matches your search.")).toBeVisible();
  await expect(page.getByText("No template matches this filter.")).toHaveCount(0);
  await page.getByRole("button", { name: "Clear search" }).click();
  await expect(page.getByLabel("Search templates")).toHaveValue("");

  await page.locator("summary", { hasText: "Custom colors" }).click();
  const field = page.locator("#color-primary");
  const before = await field.inputValue();
  await field.fill("#zzz");
  await field.press("Tab");
  await expect(field).toHaveValue("#zzz");
  await expect(field).toHaveAccessibleDescription("Enter a color like #1a2b3c.");
  await field.fill(before);
  await expect(field).toHaveAttribute("aria-invalid", "false");
});

test("gives every credit link room to be tapped on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
  await page.getByRole("button", { name: "Settings" }).click();
  await expect(page.getByRole("dialog", { name: "Settings" })).toBeVisible();
  const { violations } = await new AxeBuilder({ page }).withRules(["target-size"]).analyze();
  expect(violations).toEqual([]);
});
