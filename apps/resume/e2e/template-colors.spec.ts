import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import { inflateSync } from "node:zlib";
import { printPdf } from "./printPdf";

function pdfColors(pdf: string) {
  return [...pdf.matchAll(/stream\r?\n([\s\S]*?)\r?\nendstream/g)].flatMap((match) => {
    try {
      const content = inflateSync(Buffer.from(match[1], "latin1")).toString("latin1");
      return [...content.matchAll(/(?:[\d.]+\s+){3}(?:rg|RG)\b/g)].map((color) => color[0]);
    } catch {
      return [];
    }
  });
}

async function renderedColors(page: Page) {
  return page.locator("#resume-preview").evaluate((root) => {
    const template = root.querySelector(".tpl");
    if (!template) throw new Error("Template not found");
    const properties = [
      "color",
      "backgroundColor",
      "backgroundImage",
      "borderTopColor",
      "borderRightColor",
      "borderBottomColor",
      "borderLeftColor",
      "boxShadow",
      "textShadow",
      "fill",
      "stroke",
    ] as const;
    const nodes = [template, ...template.querySelectorAll("*")];
    const paper =
      getComputedStyle(template).backgroundColor === "rgba(0, 0, 0, 0)"
        ? getComputedStyle(root).backgroundColor
        : "";
    return [
      paper,
      ...nodes.flatMap((node) =>
        [null, "::before", "::after"].map((pseudo) => {
          const style = getComputedStyle(node, pseudo);
          if (pseudo && (style.content === "none" || style.content === "normal")) return "";
          return properties.map((property) => style[property]).join("|");
        }),
      ),
    ].join("\n");
  });
}

test("shows only colors that affect the chosen template and keeps hidden values", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
  await page.getByRole("tab", { name: "Design" }).click();
  await page.locator("summary", { hasText: "Custom colors" }).click();
  // Under load Chromium can insert nothing into this 7-character field when filling it.
  await expect(async () => {
    await page.locator("#color-primary").fill("#aabbcc");
    await expect(page.locator("#color-primary")).toHaveValue("#aabbcc", { timeout: 1000 });
  }).toPass();
  await page.getByRole("button", { name: "Minimal", exact: true }).click();
  await expect(page.locator(".color-input__field")).toHaveCount(1);
  await expect(page.locator("#color-surface")).toBeVisible();
  await page.getByRole("switch", { name: "Dark resume" }).click();
  await expect(page.locator(".color-input__field")).toHaveCount(0);
  await page.getByRole("switch", { name: "Dark resume" }).click();
  await page.getByRole("button", { name: "Modern", exact: true }).click();
  await expect(page.locator("#color-primary")).toHaveValue("#aabbcc");
});

test("prints color changes from the selected template", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
  await page.getByRole("tab", { name: "Design" }).click();
  await page.getByRole("button", { name: "Executive", exact: true }).click();
  await page.locator("summary", { hasText: "Custom colors" }).click();
  const before = pdfColors((await printPdf(page)).pdf);
  expect(before.length).toBeGreaterThan(0);
  await page.locator("#color-primary").fill("#09d012");
  const after = pdfColors((await printPdf(page)).pdf);
  expect(after).not.toEqual(before);
});

for (const mode of ["light", "dark"] as const)
  test(`template colors match the populated ${mode} preview`, async ({ page }) => {
    test.setTimeout(180_000);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.getByRole("button", { name: "Edit the example" }).click();
    await page.getByRole("tab", { name: "Design" }).click();
    if (mode === "dark") await page.getByRole("switch", { name: "Dark resume" }).click();
    await page.locator("summary", { hasText: "Custom colors" }).click();
    for (const card of await page.locator(".template-gallery__card").all()) {
      await card.click();
      await expect(card).toHaveAttribute("aria-pressed", "true");
      const classes = await page.locator("#resume-preview .tpl").getAttribute("class");
      const template = classes
        ?.split(" ")
        .find((value) => value.startsWith("tpl--") && !value.startsWith("tpl--layout-"));
      if (!template) throw new Error("Selected template not found");
      const activeColors = await page
        .locator(".color-input__field")
        .evaluateAll((fields) => fields.map((field) => field.id.replace(/^color-/, "")));
      for (const color of activeColors) {
        const input = page.locator(`#color-${color}`);
        const original = await input.inputValue();
        const before = await renderedColors(page);
        await input.fill(original === "#fa12ef" ? "#03f603" : "#fa12ef");
        await expect
          .poll(() => renderedColors(page), {
            message: `${template}: ${color} must affect the preview`,
          })
          .not.toBe(before);
        await input.fill(original);
        await expect.poll(() => renderedColors(page)).toBe(before);
      }
      for (const color of [
        "primary",
        "secondary",
        "accent",
        "background",
        "surface",
        "text",
      ] as const) {
        if (mode === "dark" && ["background", "surface", "text"].includes(color)) continue;
        if (activeColors.includes(color)) continue;
        const before = await renderedColors(page);
        const names = [`--color-${color}`];
        if (color === "secondary") names.push("--secondary-ink", "--secondary-ink-on-primary");
        if (color === "accent")
          names.push("--accent-ink", "--accent-ink-on-primary", "--on-accent");
        await page.locator("#resume-preview").evaluate((root, variables) => {
          for (const name of variables) root.style.setProperty(name, "#fa12ef");
        }, names);
        expect(
          await renderedColors(page),
          `${template}: ${color} should not affect the preview`,
        ).toBe(before);
        await page.locator("#resume-preview").evaluate((root, variables) => {
          for (const name of variables) root.style.removeProperty(name);
        }, names);
      }
    }
  });
