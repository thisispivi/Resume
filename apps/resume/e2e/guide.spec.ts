import { expect, test } from "@playwright/test";

test("places guide hints in their sections and remembers dismissal", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Start blank" }).click();
  await expect(page.locator(".workspace__guide")).toHaveCount(0);
  await expect(page.getByText("0 of 7 done")).toBeVisible();
  await expect(page.locator("#section-basics")).toContainText(
    "Start with your name and the job you want.",
  );
  await page.locator("#section-contact summary").first().click();
  await expect(page.locator("#section-contact")).toContainText("Add how employers can reach you.");
  for (const [section, hint] of [
    ["experience", "Add your jobs, most recent first."],
    ["education", "Add your studies and qualifications."],
    ["skills", "List what you are good at, in groups."],
  ]) {
    await page.locator(`#section-${section} summary`).first().click();
    await expect(page.locator(`#section-${section}`)).toContainText(hint);
  }
  await page.getByRole("tab", { name: "Design" }).click();
  await expect(page.getByRole("tabpanel", { name: "Design" })).toContainText(
    "Pick a template, colors and fonts that suit the job.",
  );
  await page.getByRole("tab", { name: "Export" }).click();
  await expect(page.getByRole("tabpanel", { name: "Export" })).toContainText(
    "In the print dialog, choose Save as PDF",
  );
  await page.getByRole("button", { name: "Dismiss guide" }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "Dismiss guide" })).toHaveCount(0);
  await expect(page.getByText("Start with your name and the job you want.")).toHaveCount(0);
});

test("shows guide hints in Italian", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Start blank" }).click();
  await page.getByRole("button", { name: "Settings" }).click();
  await page.getByRole("combobox", { name: "App language" }).click();
  await page.getByRole("option", { name: "Italiano" }).click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Nascondi guida" })).toBeVisible();
  await expect(page.locator("#section-basics .panel-hint")).toHaveText(
    "Inizia dal tuo nome e dal lavoro che cerchi.",
  );
});
