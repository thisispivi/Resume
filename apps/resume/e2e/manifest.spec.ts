import { expect, test } from "@playwright/test";

test("the published manifest supplies the installed app name", async ({ page }) => {
  await page.goto("/");
  const manifestLink = page.locator('link[rel="manifest"]');
  await expect(manifestLink).toHaveAttribute("href", /site\.webmanifest$/);
  const manifestUrl = await manifestLink.evaluate((link) => {
    if (!(link instanceof HTMLLinkElement)) throw new Error("Missing manifest link");
    return link.href;
  });
  const response = await page.request.get(manifestUrl);
  expect(response.ok()).toBe(true);
  expect(await response.json()).toMatchObject({
    name: "Resume Builder",
    short_name: "Resume Builder",
  });
});
