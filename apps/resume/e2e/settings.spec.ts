import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import packageJson from "../package.json" with { type: "json" };

const { version } = packageJson;

test("settings hold the preferences and credit the author, build and third parties", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
  await page.getByRole("button", { name: "Settings" }).click();

  const dialog = page.getByRole("dialog", { name: "Settings" });
  await expect(dialog).toContainText("Andrea Piras (Pivi)");
  await expect(dialog).toContainText(`v${version}`);
  for (const name of ["github.com/thisispivi", "linktree.pivi.dev", "Lucide", "circle-flags"]) {
    await expect(dialog.getByRole("link", { name: `${name} (opens in a new tab)` })).toBeVisible();
  }
  await expect(dialog.getByRole("link", { name: /github\.com\/thisispivi\/Resume/ })).toBeVisible();

  for (const link of await dialog.getByRole("link").all()) {
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
    await expect(link).toHaveAccessibleName(/\(opens in a new tab\)$/);
  }

  const theme = await page.locator("html").getAttribute("data-theme");
  await dialog.getByRole("switch", { name: "Dark mode" }).click();
  await expect(page.locator("html")).not.toHaveAttribute("data-theme", theme ?? "");

  const language = dialog.getByRole("combobox", { name: "App language" });
  await language.press("Enter");
  await language.press("i");
  await language.press("Enter");
  await expect(page.locator("html")).toHaveAttribute("lang", "it-IT");
  const italian = page.getByRole("dialog", { name: "Impostazioni" });
  await expect(
    italian.getByRole("link", { name: /\(si apre in una nuova scheda\)$/ }),
  ).not.toHaveCount(0);
});

test("the language menu works inside the settings dialog by mouse and keyboard", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
  await page.getByRole("button", { name: "Settings" }).click();
  const dialog = page.getByRole("dialog", { name: "Settings" });

  await dialog.getByRole("combobox", { name: "App language" }).click();
  await page.getByRole("option", { name: "Italiano" }).click();
  const italian = page.getByRole("dialog", { name: "Impostazioni" });
  await expect(italian).toBeVisible();

  const picker = italian.getByRole("combobox", { name: "Lingua dell'app" });
  await picker.press("ArrowDown");
  await expect(page.getByRole("listbox", { name: "Lingua dell'app" })).toBeVisible();
  await picker.press("Escape");
  await expect(page.getByRole("listbox", { name: "Lingua dell'app" })).toHaveCount(0);
  await expect(italian).toBeVisible();
  await expect(picker).toBeFocused();

  await picker.press("Enter");
  await picker.press("Home");
  await picker.press("Enter");
  await expect(page.getByRole("dialog", { name: "Settings" })).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Settings" })).toHaveCount(0);
});

test("the navbar keeps only brand, settings and download while settings use the width", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();

  const navbar = page.getByRole("banner");
  await expect(navbar.getByRole("link")).toHaveCount(0);
  await expect(navbar.getByRole("combobox")).toHaveCount(0);
  const actions = navbar.getByRole("button");
  await expect(actions).toHaveCount(2);
  await expect(actions.nth(0)).toHaveAccessibleName("Settings");
  await expect(actions.nth(1)).toHaveAccessibleName("Download PDF");

  await actions.nth(0).click();
  const dialog = page.getByRole("dialog", { name: "Settings" });
  for (const heading of await dialog.getByRole("heading", { level: 3 }).all()) {
    await expect(heading.locator("svg")).toHaveCount(1);
  }
  for (const row of await dialog.locator(".settings__row, .about__label").all()) {
    await expect(row.locator("svg").first()).toBeVisible();
  }

  const columns = () =>
    dialog
      .locator(".settings__preferences, .about")
      .evaluateAll((sections) => sections.map((section) => section.getBoundingClientRect().top));
  const [preferencesTop, aboutTop] = await columns();
  expect(aboutTop).toBe(preferencesTop);

  for (const theme of ["light", "dark"]) {
    if (theme === "dark") await dialog.getByRole("switch", { name: "Dark mode" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
    // Colors are mid-transition until the theme crossfade finishes.
    await page.evaluate(() =>
      Promise.all(document.getAnimations().map((animation) => animation.finished)),
    );
    const { violations } = await new AxeBuilder({ page })
      .include(".modal[open]")
      .withRules(["color-contrast"])
      .analyze();
    expect(violations.flatMap(({ nodes }) => nodes.map(({ target }) => target.join(" ")))).toEqual(
      [],
    );
  }

  await page.setViewportSize({ width: 375, height: 812 });
  const [stackedPreferences, stackedAbout] = await columns();
  expect(stackedAbout).toBeGreaterThan(stackedPreferences);
});
