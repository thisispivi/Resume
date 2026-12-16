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

test("every icon the page and manifest reference is served at its declared size", async ({
  page,
}) => {
  await page.goto("/");
  const headIcons = await page
    .locator('link[rel~="icon"], link[rel="apple-touch-icon"]')
    .evaluateAll((links) =>
      links.map((link) => ({
        // The build writes page links relative to the page, the dev server from its root.
        href: (link.getAttribute("href") ?? "").replace(/^\.\//, "/"),
        sizes: link.getAttribute("sizes") ?? "any",
      })),
    );
  expect(headIcons.map((icon) => icon.href)).toContain("/favicon.svg");

  const manifest = (await (await page.request.get("/site.webmanifest")).json()) as {
    icons: { src: string; sizes: string }[];
  };
  const icons = [...headIcons, ...manifest.icons.map(({ sizes, src }) => ({ href: src, sizes }))];

  for (const { href, sizes } of icons) {
    const response = await page.request.get(href);
    expect(response.ok(), href).toBe(true);
    if (sizes === "any") continue;
    const size = await page.evaluate(async (url) => {
      const image = new Image();
      image.src = url;
      await image.decode();
      return `${String(image.naturalWidth)}x${String(image.naturalHeight)}`;
    }, href);
    expect(size, href).toBe(sizes);
  }
});
