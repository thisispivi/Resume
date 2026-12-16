import { expect, test } from "@playwright/test";

const invalidLocaleFile = {
  name: "resume.json",
  mimeType: "application/json",
  buffer: Buffer.from(
    JSON.stringify({
      en_US: { name: "Imported resume", contact: [], experience: [{ startDate: "2021-03" }] },
    }),
  ),
};

test("rejects an invalid locale without replacing the current resume", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
  const preview = page.locator("#resume-preview");
  const originalResume = await preview.innerText();

  await page.getByRole("tab", { name: "Export", exact: true }).click();
  await page.locator("summary:visible").filter({ hasText: "Advanced" }).click();
  await page.getByLabel("Open a backup file").setInputFiles(invalidLocaleFile);

  await expect(page.getByRole("tabpanel", { name: "Export" }).getByRole("alert")).toContainText(
    "Resume language keys must be valid language tags",
  );
  await expect(page.getByRole("dialog", { name: "Open backup" })).toHaveCount(0);
  expect(await preview.innerText()).toBe(originalResume);
});

test("shows an invalid locale error in the welcome dialog", async ({ page }) => {
  await page.goto("/");
  const welcome = page.getByRole("dialog");
  await welcome.locator('input[type="file"]').setInputFiles(invalidLocaleFile);
  await expect(welcome.getByRole("alert")).toContainText(
    "Resume language keys must be valid language tags",
  );
});

test("keeps the editor usable when the preview cannot render", async ({ page }) => {
  await page.addInitScript(() => {
    // Only the resume prints short months, so the fault stays inside the preview.
    Intl.DateTimeFormat = new Proxy(Intl.DateTimeFormat, {
      construct(target, args: ConstructorParameters<typeof Intl.DateTimeFormat>) {
        if (args[1]?.month === "short") throw new Error("Formatting failed");
        return new target(...args);
      },
    });
  });

  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
  await expect(page.getByText("The resume preview could not be displayed.")).toBeVisible();
  await page.getByRole("tab", { name: "Export", exact: true }).click();
  await page.locator("summary:visible").filter({ hasText: "Advanced" }).click();
  await expect(
    page.getByRole("tabpanel", { name: "Export" }).getByText("Open a backup file", { exact: true }),
  ).toBeVisible();
});
