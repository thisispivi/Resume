import { expect, test } from "@playwright/test";

test("shows only a link to itself when another page frames the app", async ({ baseURL, page }) => {
  await page.route("**/framing-host", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: '<iframe title="framed" src="/" width="900" height="600"></iframe>',
    }),
  );
  await page.goto("/framing-host");
  const framed = page.frameLocator("iframe");
  await expect(framed.getByRole("link", { name: `${baseURL ?? ""}/` })).toBeVisible();
  await expect(framed.getByRole("dialog")).toHaveCount(0);
  await expect(framed.getByRole("button")).toHaveCount(0);
});
