import { expect, test } from "@playwright/test";

test("shows bundled round flags next to language names", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
  await page.getByRole("button", { name: "Settings" }).click();
  await page.getByRole("combobox", { name: "App language" }).press("Enter");

  const options = page.getByRole("listbox", { name: "App language" }).getByRole("option");
  await expect(options).toHaveCount(2);
  for (const option of await options.all()) {
    await expect(option).not.toContainText(/\p{Regional_Indicator}/u);
    const flag = option.locator("img.flag");
    await expect(flag).toHaveAttribute("alt", "");
    const { isLoaded, src } = await flag.evaluate((image: HTMLImageElement) => ({
      isLoaded: image.complete && image.naturalWidth > 0,
      src: image.src,
    }));
    expect(isLoaded).toBe(true);
    // Flags are bundled, so they never come from another origin.
    expect(src.startsWith("data:") || new URL(src).origin === new URL(page.url()).origin).toBe(
      true,
    );
  }
});
