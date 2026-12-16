import { expect, test } from "@playwright/test";

test("keeps disclosure and scroll state per workspace tab", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 600 });
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();

  const content = page.getByRole("tabpanel", { name: "Content" });
  const experience = content.locator("summary").filter({ hasText: "Experience" }).first();
  await experience.click();
  const experienceEntry = content
    .locator(".entry-list__summary")
    .filter({ hasText: "Consultant" })
    .first();
  await experienceEntry.click();
  const body = experienceEntry.locator("..").locator(".entry-list__body");
  await expect(body).toBeVisible();
  const scroll = await content.evaluate((panel) => {
    panel.scrollTop = 500;
    return panel.scrollTop;
  });
  expect(scroll).toBeGreaterThan(0);

  await page.getByRole("tab", { name: "Design" }).click();
  const design = page.getByRole("tabpanel", { name: "Design" });
  expect(await design.evaluate((panel) => panel.scrollTop)).toBe(0);
  await expect(content).toHaveCount(0);
  await expect(page.getByRole("textbox", { name: "Full name" })).toHaveCount(0);
  const designScroll = await design.evaluate((panel) => {
    panel.scrollTop = 350;
    return panel.scrollTop;
  });

  await page.getByRole("tab", { name: "Content" }).click();
  await expect(body).toBeVisible();
  expect(await content.evaluate((panel) => panel.scrollTop)).toBe(scroll);

  await page.getByRole("tab", { name: "Design" }).click();
  expect(await design.evaluate((panel) => panel.scrollTop)).toBe(designScroll);
});

test("resizes the editor by keyboard and remembers the width", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 800 });
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
  const workspace = page.locator(".workspace");
  const before = (await workspace.boundingBox())?.width ?? 0;
  const resizer = page.getByRole("slider", { name: "Resize the editor" });
  await resizer.focus();
  await resizer.press("ArrowRight");
  await expect
    .poll(async () => (await workspace.boundingBox())?.width ?? 0)
    .toBeGreaterThan(before);
  await page.reload();
  expect((await workspace.boundingBox())?.width ?? 0).toBeGreaterThan(before);
});

test("opens the editor section for the resume part that was clicked", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 800 });
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
  await page.locator("#resume-preview [data-section='section-skills']").first().click();
  await expect(page.locator("#section-skills")).toHaveJSProperty("open", true);
  await expect(page.locator("#section-skills")).toBeInViewport();
  await page.locator("#resume-preview [data-section='section-basics']").first().click();
  await expect(page.getByRole("textbox", { name: "Full name" })).toBeFocused();
});

test("drags the editor wider and narrower with the pointer", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 800 });
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
  const workspace = page.locator(".workspace");
  const before = (await workspace.boundingBox())?.width ?? 0;
  const grip = await page.locator(".workspace-resizer__grip").boundingBox();
  const x = (grip?.x ?? 0) + (grip?.width ?? 0) / 2;
  await page.mouse.move(x, 400);
  await page.mouse.down();
  await page.mouse.move(x + 160, 400, { steps: 4 });
  await page.mouse.up();
  await expect
    .poll(async () => (await workspace.boundingBox())?.width)
    .toBeCloseTo(before + 160, -1);
});

test("keeps the picked section selected after jumping to it", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
  const rail = page.getByRole("navigation", { name: "Sections" });
  for (const name of [/^Contact/, /^Interests/]) {
    const chip = rail.getByRole("button", { name });
    await chip.click();
    await expect(chip).toHaveAttribute("aria-current", "location");
    // The smooth scroll reports what it passes, so check again once it stops.
    await page.locator(".workspace__content:visible").evaluate(
      (scroller) =>
        new Promise<void>((resolve) => {
          let last = -1;
          const check = () => {
            if (scroller.scrollTop === last) return resolve();
            last = scroller.scrollTop;
            setTimeout(check, 150);
          };
          setTimeout(check, 150);
        }),
    );
    await expect(chip).toHaveAttribute("aria-current", "location");
  }
});
