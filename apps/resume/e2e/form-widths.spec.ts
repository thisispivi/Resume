import { expect, test } from "@playwright/test";
import { settle } from "./settle";

for (const width of [1280, 375]) {
  test(`keeps long fields readable at ${String(width)}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 812 });
    await page.goto("/");
    await page.getByRole("button", { name: "Edit the example" }).click();
    const name = page.getByRole("textbox", { name: "Full name" });
    const title = page.getByRole("textbox", { name: "Job title" });
    const nameBox = await name.boundingBox();
    const titleBox = await title.boundingBox();
    if (!nameBox || !titleBox) throw new Error("Basics fields are not visible");
    expect(titleBox.x).toBeCloseTo(nameBox.x, 0);
    expect(titleBox.width).toBeCloseTo(nameBox.width, 0);
    expect(titleBox.y).toBeGreaterThan(nameBox.y + nameBox.height);
    const hint = title.locator("..").locator(".text-input__hint");
    const hintBox = await hint.boundingBox();
    if (!hintBox) throw new Error("Job title hint is not visible");
    expect(hintBox.y).toBeGreaterThanOrEqual(titleBox.y + titleBox.height);
  });
}

// Positions are compared, so nothing may still be sliding in.
test.use({ contextOptions: { reducedMotion: "reduce" } });

test("pairs dates only when their container is wide enough", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Start blank" }).click();
  const section = page.locator("#section-experience");
  await section.locator("summary").first().click();
  await section.getByRole("button", { name: "Add Role" }).click();
  const body = section.locator(".entry-list__body").last();
  const start = body.getByLabel("Start", { exact: true });
  const end = body.getByLabel("End", { exact: true });
  await settle(page);
  await body.evaluate((element) => {
    element.style.width = "600px";
  });
  const startWide = await start.boundingBox();
  const endWide = await end.boundingBox();
  if (!startWide || !endWide) throw new Error("Date fields are not visible");
  expect(startWide.y).toBeCloseTo(endWide.y, 0);
  expect(endWide.x).toBeGreaterThan(startWide.x);
  await body.evaluate((element) => {
    element.style.width = "300px";
  });
  const startNarrow = await start.boundingBox();
  const endNarrow = await end.boundingBox();
  if (!startNarrow || !endNarrow) throw new Error("Date fields are not visible");
  expect(endNarrow.y).toBeGreaterThan(startNarrow.y + startNarrow.height);
});
