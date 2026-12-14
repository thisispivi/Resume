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
