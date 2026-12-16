import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import type { Locator, Page } from "@playwright/test";
import { printPdf } from "./printPdf";

// Every interactive element of the builder is used here or in the spec that
// docs/testing.md names for it, and each check looks at the result, not only
// that the control can be clicked.

const LIST_SECTIONS = [
  ["experience", "Role"],
  ["education", "Qualification"],
  ["skills", "Skill group"],
  ["languages", "Language"],
  ["projects", "Project"],
  ["certifications", "Certification"],
  ["licenses", "Licence or permit"],
  ["awards", "Award"],
  ["publications", "Publication"],
  ["courses", "Course"],
  ["volunteering", "Role"],
  ["references", "Reference"],
] as const;

// A 1x1 PNG, enough for the photo editor to load.
const PIXEL_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
);

async function downloadFrom(page: Page, trigger: () => Promise<void>) {
  const download = page.waitForEvent("download", { timeout: 20_000 });
  await trigger();
  return readFile(await (await download).path(), "utf8");
}

/** Fills every field of an open entry; the first text field gets `title`. */
async function fillEntry(entry: Locator, title: string) {
  const texts = await entry.locator('input[type="text"], textarea').all();
  for (const [index, field] of texts.entries()) {
    await field.fill(index === 0 ? title : `${title} detail ${String(index)}`);
  }
  for (const field of await entry.locator('input[type="url"]').all()) {
    await field.fill("https://example.com/entry");
  }
  for (const field of await entry.locator('input[type="month"]').all()) {
    await field.fill("2021-03");
  }
  for (const box of await entry.locator('input[type="checkbox"]').all()) {
    await box.check();
  }
}

test("adds, fills, reorders and removes entries in every content section", async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto("/");
  await page.getByRole("button", { name: "Start blank" }).click();
  const preview = page.locator("#resume-preview");

  await page.getByRole("textbox", { name: "Full name" }).fill("Ada Example");
  await page.getByRole("textbox", { name: "Job title" }).fill("Engineer");
  await page.getByRole("textbox", { name: "Summary" }).fill("Builds careful things.");
  await expect(preview).toContainText("Builds careful things.");

  for (const [id, item] of LIST_SECTIONS) {
    const section = page.locator(`#section-${id}`);
    await section.locator("summary").first().click();
    await section.getByRole("button", { name: `Add ${item}` }).click();
    await fillEntry(section.locator(".entry-list__item").last(), `${id} sample`);
    await expect(preview, id).toContainText(`${id} sample`);
  }

  // Order and removal, shown in the preview.
  const experience = page.locator("#section-experience");
  await experience.getByRole("button", { name: "Add Role" }).click();
  await fillEntry(experience.locator(".entry-list__item").last(), "second job");
  const titles = experience.locator(".entry-list__title");
  await experience.getByRole("button", { name: "Move up" }).last().click();
  await expect(titles.first()).toContainText("second job");
  await experience.getByRole("button", { name: "Move down" }).first().click();
  await expect(titles.first()).toContainText("experience sample");
  await experience.getByRole("button", { name: "Remove" }).last().click();
  await expect(preview).not.toContainText("second job");
  await experience.getByRole("button", { name: "Undo" }).click();
  await expect(preview).toContainText("second job");

  const references = page.locator("#section-references");
  await references.getByRole("button", { name: "Remove" }).click();
  const onRequest = references.getByRole("switch", { name: /available on request/ });
  await onRequest.click();
  await expect(onRequest).toHaveAttribute("aria-checked", "true");
  await expect(preview).toContainText("References available on request.");

  const contact = page.locator("#section-contact");
  await contact.locator("summary").first().click();
  await contact.getByRole("button", { name: "Add Contact" }).click();
  // Custom is the last of many types, so pick it by keyboard.
  const type = contact.getByRole("combobox", { name: "Type" });
  await type.press("ArrowDown");
  await type.press("End");
  await type.press("Enter");
  await expect(type).toContainText("Custom");
  await contact.getByRole("textbox", { name: "Value" }).fill("https://example.com/blog");
  await contact.getByRole("textbox", { name: "Display label" }).fill("Ada's blog");
  await expect(preview).toContainText("Ada's blog");

  const details = page.locator("details", {
    has: page.locator("summary", { hasText: "Personal details" }),
  });
  await details.locator("summary").click();
  await fillEntry(details, "Turin, Italy");
  await expect(preview).toContainText("Turin, Italy");

  const interests = page.locator("details", {
    has: page.locator("summary", { hasText: "Interests" }),
  });
  await interests.locator("summary").click();
  await interests.getByRole("textbox", { name: "Interests" }).fill("Chess, Hiking");
  await expect(preview).toContainText("Chess");

  const custom = page.locator("details", {
    has: page.locator("summary", { hasText: "Custom sections" }),
  });
  await custom.locator("summary").first().click();
  await custom.getByRole("button", { name: "Add Section" }).click();
  await custom.getByRole("textbox", { name: "Section title" }).fill("Talks");
  await custom.getByRole("button", { name: "Add Entry" }).click();
  await fillEntry(custom.locator(".entry-list .entry-list .entry-list__item").last(), "Food Expo");
  await expect(preview).toContainText("Talks");
  await expect(preview).toContainText("Food Expo");

  // Photo: upload, position, save, then remove.
  await page.locator('input[type="file"][accept="image/*"]').setInputFiles({
    name: "photo.png",
    mimeType: "image/png",
    buffer: PIXEL_PNG,
  });
  const photoDialog = page.getByRole("dialog", { name: "Position photo" });
  await photoDialog.getByRole("slider").fill("2");
  await photoDialog.getByRole("button", { name: "Save" }).click();
  await expect(photoDialog).toBeHidden();
  const avatar = preview.locator("img").first();
  await page.getByRole("tab", { name: "Design" }).click();
  await page
    .locator(".template-gallery__grid")
    .getByRole("button", { name: "Modern", exact: true })
    .click();
  await expect(avatar).toHaveAttribute("src", /^data:image\//);
  await page.getByRole("tab", { name: "Content" }).click();
  await page.locator("#section-basics").getByRole("button", { name: "Remove" }).click();
  await expect(preview.locator("img")).toHaveCount(0);
});

test("filters templates, picks a font and switches the resume to dark", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
  await page.getByRole("tab", { name: "Design" }).click();
  const filters = page.getByRole("group", { name: "Filter templates" });
  const cards = page.locator(".template-gallery__card");
  for (const name of ["ATS-friendly", "One column", "Two columns", "Creative", "Formal"]) {
    await filters.getByRole("button", { name }).click();
    await expect(filters.getByRole("button", { name })).toHaveAttribute("aria-pressed", "true");
    expect(await cards.count(), name).toBeGreaterThan(0);
  }
  await filters.getByRole("button", { name: "All" }).click();
  await expect(cards).toHaveCount(45);

  const name = page.locator("#resume-preview h1");
  await page.getByRole("combobox", { name: "Font" }).click();
  await page.getByRole("option", { name: "Lora", exact: true }).click();
  await expect(name).toHaveCSS("font-family", /Lora/);
  await page.getByRole("combobox", { name: "Font" }).click();
  await page.getByRole("option", { name: "Template fonts" }).click();
  await expect(name).not.toHaveCSS("font-family", /Lora/);

  const darkResume = page.getByRole("switch", { name: "Dark resume" });
  await darkResume.click();
  await expect(darkResume).toHaveAttribute("aria-checked", "true");
  await expect(page.locator("#resume-preview")).toHaveCSS("background-color", "rgb(30, 41, 59)");
});

test("manages languages, backups and a full reset from the Export tab", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
  await page.getByRole("tab", { name: "Export", exact: true }).click();
  const panel = page.getByRole("tabpanel", { name: "Export" });

  // The example has English and Italian: remove the one being edited, then add it back.
  const language = panel.getByRole("combobox", { name: "Resume language" });
  await expect(language).toContainText("English");
  await panel.getByRole("button", { name: "Remove this language" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Remove this language" }).click();
  await expect(language).toContainText("Italian");
  await expect(panel.getByRole("button", { name: "Remove this language" })).toHaveCount(0);
  const add = panel.getByRole("combobox", { name: "Add a language" });
  await add.press("ArrowDown");
  await add.press("End");
  await add.press("Enter");
  await expect(language).toContainText("English");
  await expect(panel.getByRole("button", { name: "Remove this language" })).toBeVisible();

  await panel.locator("summary", { hasText: "Advanced" }).click();
  const backup = JSON.parse(
    await downloadFrom(page, () =>
      panel.getByRole("button", { name: "Save a backup file" }).click(),
    ),
  ) as Record<string, { name?: string }>;
  // The re-added English version starts as a copy of the Italian one.
  expect(backup["en-US"]?.name).toBe(backup["it-IT"]?.name);
  const blank = await downloadFrom(page, () =>
    panel.getByRole("button", { name: "Blank file to fill in by hand" }).click(),
  );
  expect(Object.keys(JSON.parse(blank) as object)).toContain("en-US");

  const edited = Object.fromEntries(
    Object.entries(backup).map(([locale, data]) => [locale, { ...data, name: "Restored Name" }]),
  );
  const transfer = await page.evaluateHandle((json) => {
    const data = new DataTransfer();
    data.items.add(new File([json], "dropped.json", { type: "application/json" }));
    return data;
  }, JSON.stringify(edited));
  await panel.locator(".file-uploader__button").dispatchEvent("drop", { dataTransfer: transfer });
  await expect(page.getByRole("dialog", { name: "Open backup" })).toContainText("dropped.json");
  await page
    .getByRole("dialog", { name: "Open backup" })
    .getByRole("button", { name: "Cancel" })
    .click();
  await expect(page.locator("#resume-preview")).not.toContainText("Restored Name");
  await panel.locator('input[type="file"]').setInputFiles({
    name: "backup.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(edited)),
  });
  await expect(page.getByRole("dialog", { name: "Open backup" })).toBeVisible();
  await expect(page.locator("#resume-preview")).not.toContainText("Restored Name");
  await page
    .getByRole("dialog", { name: "Open backup" })
    .getByRole("button", { name: "Open backup" })
    .click();
  await expect(page.locator("#resume-preview")).toContainText("Restored Name");

  await panel.locator("summary", { hasText: "Start over" }).click();
  await panel.getByRole("button", { name: "Reset everything" }).click();
  await page
    .getByRole("dialog", { name: "Reset everything" })
    .getByRole("button", { name: "Reset everything" })
    .click();
  await expect(page.getByRole("dialog", { name: "Let's build your resume" })).toBeVisible();
});

test("backup actions fit at desktop width", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
  await page.getByRole("tab", { name: "Export", exact: true }).click();
  await page.locator("summary:visible").filter({ hasText: "Advanced" }).click();
  for (const action of await page.locator(".export-panel__actions .btn").all()) {
    expect(await action.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(
      true,
    );
  }
});

test("backup actions fit on mobile and the file input has visible keyboard focus", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
  await page.locator(".mobile-nav").getByRole("button", { name: "Export" }).click();
  await page
    .getByRole("navigation", { name: "Sections" })
    .getByRole("button", { name: /^Advanced/ })
    .click();
  const actions = page.locator(".export-panel__actions");
  for (const action of await actions.locator(".btn").all()) {
    expect(await action.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(
      true,
    );
  }
  const input = page.getByLabel("Open a backup file");
  await input.focus();
  await expect(input).toBeFocused();
  const outline = await page
    .locator(".file-uploader__button")
    .evaluate((element) => getComputedStyle(element).outlineStyle);
  expect(outline).not.toBe("none");
});

for (const setup of [
  { label: "desktop in light", width: 1280, height: 800, isDark: false },
  { label: "mobile in dark", width: 375, height: 812, isDark: true },
]) {
  test(`navbar, settings, zoom and navigation work on ${setup.label}`, async ({ page }) => {
    await page.setViewportSize({ width: setup.width, height: setup.height });
    await page.goto("/");
    await page.getByRole("button", { name: "Edit the example" }).click();

    await page.getByRole("button", { name: "Settings" }).click();
    const settings = page.getByRole("dialog", { name: "Settings" });
    const theme = settings.getByRole("switch", { name: "Dark mode" });
    if (setup.isDark) await theme.click();
    await expect(page.locator("html")).toHaveAttribute(
      "data-theme",
      setup.isDark ? "dark" : "light",
    );
    await settings.getByRole("button", { name: "Close dialog" }).click();
    await expect(settings).toBeHidden();

    const isMobile = setup.width < 768;
    if (isMobile) {
      const nav = page.locator(".mobile-nav");
      for (const tab of ["Design", "Export", "Content"]) {
        await nav.getByRole("button", { name: tab }).click();
        await expect(nav.getByRole("button", { name: tab })).toHaveAttribute(
          "aria-current",
          "true",
        );
      }
      await nav.getByRole("button", { name: "Preview" }).click();
      await expect(page.locator("#resume-preview")).toBeVisible();
    }

    const zoom = page.locator(".preview-stage__zoom-value");
    const before = await zoom.innerText();
    await page.getByRole("button", { name: "Zoom in" }).click();
    await expect(zoom).not.toHaveText(before);
    await page.getByRole("button", { name: "Zoom out" }).click();
    await expect(zoom).toHaveText(before);

    await printPdf(page);
  });
}

test("renders and exports every template and every palette at least once", async ({ page }) => {
  test.setTimeout(600_000);
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
  await page.getByRole("tab", { name: "Design" }).click();
  const cards = page.locator(".template-gallery__card");
  const swatches = page.locator(".palette-picker .swatch");
  const palettes = await swatches.evaluateAll((items) =>
    items.map((item) => item.getAttribute("aria-label") ?? ""),
  );
  expect(new Set(palettes).size).toBe(55);
  const templateCount = await cards.count();
  expect(templateCount).toBe(45);

  // One export per palette covers every template too, since there are more palettes.
  for (const [index, palette] of palettes.entries()) {
    const card = cards.nth(index % templateCount);
    await card.click();
    await expect(card).toHaveAttribute("aria-pressed", "true");
    const swatch = page
      .locator(".palette-picker")
      .getByRole("button", { name: palette, exact: true });
    await swatch.click();
    await expect(swatch).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#resume-preview h1")).toBeVisible();
    await printPdf(page);
  }
});

test("picks dates by month and year grids and keeps free text editable", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
  await page.locator("#section-experience summary").first().click();
  const experience = page.locator("#section-experience");
  await experience.locator(".entry-list__summary").first().click();
  const start = experience.getByRole("textbox", { name: "Start" }).first();
  await expect(start).toHaveValue("03/2021");

  await experience.getByRole("button", { name: "Open the calendar for Start" }).first().click();
  const calendar = page.locator(".date-field__content:visible");
  await calendar.getByRole("button", { name: /^2021$/ }).click();
  await calendar.getByRole("button", { name: "Previous" }).click();
  await calendar.getByText("2019", { exact: true }).click();
  await calendar.getByText("Sep", { exact: true }).click();
  await expect(start).toHaveValue("09/2019");
  await expect(page.locator("#resume-preview")).toContainText("Sep 2019");

  await start.fill("04/2018");
  await start.press("Enter");
  await expect(page.locator("#resume-preview")).toContainText("Apr 2018");

  await page.locator("#section-details summary").first().click();
  const details = page.locator("#section-details");
  await expect(details.getByRole("textbox", { name: "Birth date" })).toHaveValue("04/12/1995");
  await details.getByRole("button", { name: "Open the calendar for Birth date" }).click();
  await calendar.getByRole("button", { name: "April", exact: true }).click();
  await calendar.getByText("Jun", { exact: true }).click();
  await calendar.locator(".date-field__cell:not([data-outside-range])", { hasText: /^7$/ }).click();
  await expect(page.locator("#resume-preview")).toContainText("June 7, 1995");
});

test("confirms palette, language and backup actions with a toast", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
  const toasts = page.getByRole("region", { name: /Notifications/ });

  await page.getByRole("tab", { name: "Design" }).click();
  await page.locator("summary", { hasText: "Custom colors" }).click();
  await page.getByRole("textbox", { name: "Palette name" }).fill("Mine");
  await page.getByRole("button", { name: "Save palette" }).click();
  await expect(toasts).toContainText("Palette saved");

  await page.getByRole("tab", { name: "Export" }).click();
  const download = page.waitForEvent("download");
  await page.locator("summary:visible").filter({ hasText: "Advanced" }).click();
  await page.getByRole("button", { name: /^Save a backup file/ }).click();
  await download;
  await expect(toasts).toContainText("Backup file downloaded");
  await page.emulateMedia({ media: "print" });
  await expect(page.getByText("Backup file downloaded")).toBeHidden();
});
