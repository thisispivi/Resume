import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZsAAAAASUVORK5CYII=",
  "base64",
);

test("drops remote photos and permits uploaded photos, fonts, and PDF export", async ({
  baseURL,
  page,
}) => {
  const attemptedPhotoRequests: string[] = [];
  const externalRequests: string[] = [];
  page.on("request", (request) => {
    const url = request.url();
    if (/^https?:/.test(url) && new URL(url).origin !== new URL(baseURL ?? "").origin) {
      externalRequests.push(url);
    }
  });
  await page.route("https://images.example.test/**", (route) => {
    attemptedPhotoRequests.push(route.request().url());
    return route.abort();
  });
  await page.addInitScript(() => {
    document.addEventListener("securitypolicyviolation", (event) => {
      const current = document.documentElement.dataset.violations ?? "";
      document.documentElement.dataset.violations = current + event.violatedDirective + " ";
    });
  });
  await page.goto("/");
  const welcome = page.getByRole("dialog");
  await welcome.locator('input[type="file"]').setInputFiles({
    name: "resume.json",
    mimeType: "application/json",
    buffer: Buffer.from(
      JSON.stringify({
        "en-US": {
          name: "Photo fixture",
          photo: "https://images.example.test/photo.png",
          contact: [],
        },
      }),
    ),
  });
  const resume = page.locator("#resume-preview");
  await expect(resume.getByRole("heading", { name: "Photo fixture" })).toBeVisible();
  expect(attemptedPhotoRequests).toEqual([]);

  await page.locator('input[accept="image/*"]').setInputFiles({
    name: "photo.png",
    mimeType: "image/png",
    buffer: png,
  });
  await page.getByRole("dialog").getByRole("button", { name: "Save", exact: true }).click();
  await expect(resume.getByRole("img", { name: "Photo fixture" })).toHaveAttribute(
    "src",
    /^data:image\/png/,
  );

  await page.getByRole("tab", { name: "Design" }).click();
  const font = page.getByRole("combobox", { name: "Font" });
  await font.press("End");
  await font.press("Enter");
  await expect(resume.locator("h1")).toHaveCSS("font-family", /Permanent Marker/);

  const download = page.waitForEvent("download", { timeout: 10_000 });
  await page.getByRole("button", { name: "Download PDF" }).click();
  expect(await readFile(await (await download).path(), "latin1")).toMatch(/^%PDF-/);
  expect(await page.locator("html").getAttribute("data-violations")).toBeNull();
  expect(externalRequests.filter((url) => !url.startsWith("https://images.example.test"))).toEqual(
    [],
  );
});
