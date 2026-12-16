import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZsAAAAASUVORK5CYII=",
  "base64",
);

async function expectNoSeriousViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page }).disableRules("color-contrast").analyze();
  expect(violations.filter(({ impact }) => impact === "serious" || impact === "critical")).toEqual(
    [],
  );
}

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("changes language by keyboard and persists the app and document language", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Edit the example" }).click();
  await page.getByRole("button", { name: "Settings" }).click();
  const appLanguage = page.getByRole("combobox", { name: "App language" });
  await appLanguage.press("Enter");
  await appLanguage.press("i");
  await expect(page.getByRole("option", { name: "Italiano" })).toHaveClass(/--highlighted/);
  await expect(appLanguage).toBeFocused();
  await appLanguage.press("Space");
  await expect(page.locator("html")).toHaveAttribute("lang", "it-IT");
  await expect(page.locator("#resume-preview")).toHaveAttribute("lang", "en-US");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "it-IT");
  await page.getByRole("button", { name: "Impostazioni" }).click();

  const italianLanguagePicker = page.getByRole("combobox", { name: "Lingua dell'app" });
  await italianLanguagePicker.press("ArrowDown");
  await expect(page.getByRole("listbox")).toBeVisible();
  await italianLanguagePicker.press("Tab");
  await expect(page.getByRole("listbox")).toBeHidden();
});

test("moves through tabs and operates font, resume language and contact type by keyboard", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Edit the example" }).click();
  const content = page.getByRole("tab", { name: "Content" });
  const design = page.getByRole("tab", { name: "Design" });
  const exportTab = page.getByRole("tab", { name: "Export" });

  await content.press("ArrowRight");
  await expect(design).toBeFocused();
  await expect(page.getByRole("tabpanel", { name: "Design" })).toBeVisible();
  await expect(content).toHaveAttribute("tabindex", "-1");
  const font = page.getByRole("combobox", { name: "Font" });
  await font.press("ArrowDown");
  await font.press("End");
  const lastFont = page.getByRole("listbox").getByRole("option").last();
  await expect(lastFont).toHaveClass(/--highlighted/);
  const lastFontLabel = await lastFont.innerText();
  await font.press("Enter");
  await expect(font).toContainText(lastFontLabel);

  await design.press("End");
  await expect(exportTab).toBeFocused();
  const resumeLanguage = page.getByRole("combobox", { name: "Resume language" });
  await resumeLanguage.press("Enter");
  await expect(page.getByRole("listbox", { name: "Resume language" })).toBeVisible();
  await resumeLanguage.press("End");
  await expect(page.getByRole("listbox").getByRole("option").last()).toHaveClass(/--highlighted/);
  await resumeLanguage.press("Enter");
  await expect(page.locator("#resume-preview")).toHaveAttribute("lang", "it-IT");

  await exportTab.press("Home");
  await expect(content).toBeFocused();
  await page.locator("summary:visible").filter({ hasText: "Contact" }).first().press("Enter");
  await page.getByRole("button", { name: "Add Contact" }).press("Enter");
  const contactType = page.getByRole("combobox", { name: "Type" });
  await contactType.press("ArrowDown");
  await contactType.press("End");
  await contactType.press("Escape");
  await expect(page.getByRole("listbox")).toBeHidden();
  await expect(contactType).toContainText("Email");
  await contactType.press("End");
  await contactType.press("Enter");
  await expect(contactType).toContainText("Custom");
  await expect(page.locator("summary button, summary a")).toHaveCount(0);
});

test("keeps one main landmark and every control inside a landmark", async ({ page }) => {
  await page.getByRole("button", { name: "Edit the example" }).click();
  const { violations } = await new AxeBuilder({ page })
    .withRules([
      "landmark-main-is-top-level",
      "landmark-no-duplicate-main",
      "landmark-unique",
      "region",
    ])
    .analyze();
  expect(violations).toEqual([]);
});

test("keeps a main landmark and a heading on phones, in the editor and the preview", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.getByRole("button", { name: "Start blank" }).click();
  const scan = async () =>
    (
      await new AxeBuilder({ page })
        .withRules([
          "landmark-one-main",
          "page-has-heading-one",
          "landmark-unique",
          "empty-heading",
          "region",
        ])
        .analyze()
    ).violations;
  expect(await scan()).toEqual([]);
  await page.getByRole("button", { name: "Preview" }).click();
  await expect(page.getByRole("region", { name: "Preview" })).toBeVisible();
  expect(await scan()).toEqual([]);
});

test("has no serious or critical axe violations on the tabs and dialogs", async ({ page }) => {
  // Many full-page scans; alone it takes about 13s, more when workers compete.
  test.slow();
  await expectNoSeriousViolations(page);
  await page.getByRole("button", { name: "Edit the example" }).click();

  for (const tab of ["Content", "Design", "Export"]) {
    await page.getByRole("tab", { name: tab }).click();
    await expectNoSeriousViolations(page);
  }

  await page.getByRole("tab", { name: "Content" }).click();
  await expect(page.getByRole("tabpanel", { name: "Content" })).toBeVisible();
  await page.locator('input[accept="image/*"]').setInputFiles({
    name: "photo.png",
    mimeType: "image/png",
    buffer: png,
  });
  await expect(page.getByRole("dialog")).toBeVisible();
  await expectNoSeriousViolations(page);
});
