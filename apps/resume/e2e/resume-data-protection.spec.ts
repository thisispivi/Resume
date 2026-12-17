import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
});

test("cancel keeps the resume and all languages", async ({ page }) => {
  const name = page.getByRole("textbox", { name: "Full name" });
  await name.fill("Keep these changes");
  await page.getByRole("tab", { name: "Export" }).press("Enter");
  await page.locator("summary:visible").filter({ hasText: "Start over" }).press("Enter");
  const reset = page.getByRole("button", { name: "Reset everything" });
  await reset.press("Enter");
  const dialog = page.getByRole("dialog");
  const cancel = dialog.getByRole("button", { name: "Cancel" });
  await expect(cancel).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(dialog).toBeHidden();
  await expect(reset).toBeFocused();

  const remove = page.getByRole("button", { name: "Remove this language" });
  await remove.press("Enter");
  await expect(cancel).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(remove).toBeVisible();

  await page.getByRole("tab", { name: "Content" }).press("Enter");
  await expect(name).toHaveValue("Keep these changes");
});

test("undo restores a nested entry to its original position", async ({ page }) => {
  const file = {
    name: "resume.json",
    mimeType: "application/json",
    buffer: Buffer.from(
      JSON.stringify({
        "en-US": {
          name: "Example",
          jobTitle: "Engineer",
          contact: [],
          customSections: [
            {
              title: "Workshops",
              entries: [
                { title: "Morning class" },
                { title: "Afternoon class" },
                { title: "Evening class" },
              ],
            },
          ],
        },
      }),
    ),
  };

  await page.getByRole("tab", { name: "Export" }).press("Enter");
  await page.locator("summary:visible").filter({ hasText: "Advanced" }).click();
  await page.getByLabel("Open a backup file").setInputFiles(file);
  await page
    .getByRole("dialog", { name: "Open backup" })
    .getByRole("button", { name: "Open backup" })
    .click();
  await expect(page.locator("#resume-preview")).toContainText("Morning class");
  await page.getByRole("tab", { name: "Content" }).press("Enter");

  await page.locator("summary:visible").filter({ hasText: "Custom sections" }).press("Enter");
  await page.locator("summary:visible").filter({ hasText: "Workshops" }).press("Enter");
  const row = page.locator("summary:visible").filter({ hasText: "Afternoon class" });
  await row
    .locator("..")
    .locator("..")
    .getByRole("button", { name: "Remove", exact: true })
    .press("Enter");
  await expect(row).toHaveCount(0);

  const undo = page.getByRole("button", { name: "Undo", exact: true });
  await expect(undo).toBeFocused();
  await page.keyboard.press("Enter");
  const entries = page
    .locator("summary")
    .filter({ hasText: /^(Morning|Afternoon|Evening) class$/ });
  await expect(entries).toHaveText(["Morning class", "Afternoon class", "Evening class"]);
  await expect(undo).toHaveCount(0);
});

test("announces an invalid file in the welcome dialog and clears the error on close", async ({
  page,
}) => {
  await page.getByRole("tab", { name: "Export" }).press("Enter");
  await page.locator("summary:visible").filter({ hasText: "Start over" }).press("Enter");
  const reset = page.getByRole("button", { name: "Reset everything" });
  await reset.press("Enter");
  const resetDialog = page.getByRole("dialog", { name: "Reset everything" });
  await resetDialog.getByRole("button", { name: "Reset everything" }).press("Enter");

  const welcome = page.getByRole("dialog", { name: "Let's build your resume" });
  const picker = page.waitForEvent("filechooser");
  await welcome.getByRole("button", { name: /Open a backup file/ }).press("Enter");
  await (
    await picker
  ).setFiles({
    name: "broken.json",
    mimeType: "application/json",
    buffer: Buffer.from("{"),
  });
  await expect(welcome.getByRole("alert")).toContainText("This file could not be opened");
  await page.keyboard.press("Escape");
  await expect(welcome).toBeHidden();
  await expect(page.getByText("This file could not be opened", { exact: false })).toHaveCount(0);
});
