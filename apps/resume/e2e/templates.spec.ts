import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import { printPdf } from "./printPdf";

const data = {
  "en-US": {
    name: "Template fixture",
    jobTitle: "Engineer",
    contact: [],
    personalDetails: {
      birthPlace: "Example birthplace",
      gender: "Example gender",
      maritalStatus: "Example marital status",
      noticePeriod: "Example notice period",
      willingToRelocate: "Example relocation",
      desiredSalary: "Example salary",
      shiftAvailability: "Weekend shifts",
      travelAvailability: "Local travel",
    },
    experience: [
      {
        position: "Engineer",
        company: "Example Studio",
        website: "https://example.com/studio",
        industry: "Hospitality services",
        startDate: "2020-03",
        technologies: ["Work technology"],
      },
      { position: "Designer", company: "Legacy Studio" },
    ],
    education: [
      {
        degree: "Master of Science",
        institution: "Example University",
        website: "http://example.com/university",
        field: "Applied Mathematics",
        grades: "Distinction",
        thesis: "Numerical Methods",
        highlights: ["Research grant"],
      },
    ],
    volunteering: [
      {
        organization: "Example Community",
        role: "Mentor",
        website: "https://example.com/community",
      },
    ],
    licenses: [
      {
        name: "Food premises supervisor licence",
        issuer: "Example Council",
        expiryDate: "2028-04",
        credentialId: "LIC-456",
        link: "https://example.com/licence",
      },
    ],
    projects: [
      {
        name: "Example Project",
        role: "Project lead",
        startDate: "2021-08",
        technologies: ["Versioned builds", "Versioned builds"],
        link: "https://example.com/portfolio",
      },
      { name: "Second" },
      { name: "Third" },
      { name: "Fourth project" },
    ],
    certifications: [
      {
        name: "Example Certification",
        expiryDate: "2028-04",
        credentialId: "CERT-123",
        link: "https://example.com/credential",
      },
    ],
    languages: [{ language: "English", proficiency: "Native" }, { language: "English" }],
    skills: [
      { category: "Engineering", items: ["Testing", "Testing", ""] },
      { category: "Engineering", items: ["Testing"] },
    ],
    interests: ["Urban sketching", "Urban sketching"],
  },
};

test("renders the resume fields consistently in all 45 templates", async ({ page }) => {
  test.setTimeout(180_000);
  const keyWarnings: string[] = [];
  page.on("console", (message) => {
    if (message.text().includes("same key")) keyWarnings.push(message.text());
  });
  await page.addInitScript((resumeDataMap) => {
    localStorage.setItem("resume-builder-state-v3", JSON.stringify({ resumeDataMap }));
  }, data);
  await page.goto("/");
  await page.getByRole("tab", { name: "Design" }).click();
  const templates = page.locator(".template-gallery__card");
  await expect(templates).toHaveCount(45);
  const preview = page.locator("#resume-preview");
  const organizations = [
    ["Example Studio", "https://example.com/studio"],
    ["Example University", "http://example.com/university"],
    ["Example Community", "https://example.com/community"],
  ] as const;

  const fields = [
    "Applied Mathematics",
    "Distinction",
    "Numerical Methods",
    "Research grant",
    "Project lead",
    "Aug 2021",
    "Versioned builds",
    "Fourth project",
    "Example Certification",
    "Apr 2028",
    "CERT-123",
    "Hospitality services",
    "Food premises supervisor licence",
    "Example Council",
    "LIC-456",
    "Work technology",
    ...Object.values(data["en-US"].personalDetails),
  ];
  // Every template shares one engine, so one PDF per page structure covers the print paths.
  const exportedLayouts = new Set<string>();
  for (const template of await templates.all()) {
    const name = await template.innerText();
    await template.click();
    await expect(template).toHaveAttribute("aria-pressed", "true");
    for (const value of fields) {
      await expect(preview, name).toContainText(value);
    }
    await expect(
      preview.getByRole("link", { name: "https://example.com/portfolio" }),
      name,
    ).toHaveAttribute("href", "https://example.com/portfolio");
    for (const [label, href] of organizations) {
      await expect(preview.getByRole("link", { name: label, exact: true }), name).toHaveAttribute(
        "href",
        href,
      );
    }
    await expect(preview.getByText("Legacy Studio", { exact: true }), name).toBeVisible();
    await expect(preview.getByRole("link", { name: "Legacy Studio" }), name).toHaveCount(0);
    const layout = await preview
      .locator(".tpl")
      .evaluate(
        (root) => [...root.classList].find((name) => name.startsWith("tpl--layout-")) ?? "",
      );
    if (exportedLayouts.has(layout)) continue;
    exportedLayouts.add(layout);
    const { pdf } = await printPdf(page);
    expect(pdf, name).toContain("/URI (https://example.com/portfolio)");
    expect(pdf, name).toContain("/URI (https://example.com/credential)");
    expect(pdf, name).toContain("/URI (https://example.com/licence)");
    for (const [, href] of organizations) expect(pdf, name).toContain(`/URI (${href})`);
  }
  expect([...exportedLayouts].sort()).toEqual([
    "tpl--layout-banner",
    "tpl--layout-columns",
    "tpl--layout-gutter",
    "tpl--layout-sidebar-left",
    "tpl--layout-sidebar-right",
    "tpl--layout-single",
  ]);
  expect(keyWarnings).toEqual([]);
});

test("filters the gallery by tag and keeps Bold styles in their own group", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
  await page.getByRole("tab", { name: "Design" }).click();
  const filters = page.getByRole("group", { name: "Filter templates" });
  const cards = page.locator(".template-gallery__card");
  const bold = page.getByRole("region", { name: "Bold" });

  await expect(bold).toContainText("not ATS-friendly");
  await expect(bold.locator(".template-gallery__card")).toHaveCount(14);

  await filters.getByRole("button", { name: "ATS-friendly" }).click();
  await expect(filters.getByRole("button", { name: "ATS-friendly" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(cards).toHaveCount(8);
  await expect(bold).toHaveCount(0);

  await filters.getByRole("button", { name: "All" }).click();
  await expect(cards).toHaveCount(45);
});

test("keeps every template's text readable in its suggested palettes", async ({ page }) => {
  test.setTimeout(180_000);
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
  await page.getByRole("tab", { name: "Design" }).click();
  const cards = page.locator(".template-gallery__card");
  const failures: string[] = [];

  for (const card of await cards.all()) {
    await card.click();
    await expect(card).toHaveAttribute("aria-pressed", "true");
    const suggested = page.locator(".palette-picker__group").first();
    await expect(suggested.locator(".palette-picker__group-label")).toHaveText(
      "Suggested for this template",
    );
    for (const swatch of await suggested.locator(".swatch").all()) {
      await swatch.click();
      await expect(swatch).toHaveAttribute("aria-pressed", "true");
      const low = await page.locator("#resume-preview").evaluate((root) => {
        const probe = document.createElement("canvas").getContext("2d");
        const parse = (value: string) => {
          const srgb = /^color\(srgb ([\d.e-]+) ([\d.e-]+) ([\d.e-]+)(?: \/ ([\d.]+))?\)/.exec(
            value,
          );
          if (srgb) return [1, 2, 3].map((i) => Number(srgb[i]) * 255).concat(Number(srgb[4] ?? 1));
          if (!probe) return [0, 0, 0, 1];
          probe.fillStyle = value;
          const color = probe.fillStyle;
          if (color.startsWith("#"))
            return [1, 3, 5].map((i) => Number.parseInt(color.slice(i, i + 2), 16)).concat(1);
          const [r, g, b, a = 1] = (color.match(/[\d.]+/g) ?? []).map(Number);
          return [r, g, b, a];
        };
        const over = (top: number[], bottom: number[]) =>
          [0, 1, 2].map((i) => top[i] * top[3] + bottom[i] * (1 - top[3])).concat(1);
        const backdrop = (element: Element | null) => {
          const layers: number[][] = [];
          for (let node = element; node; node = node.parentElement) {
            const color = parse(getComputedStyle(node).backgroundColor);
            if (color[3] > 0) layers.push(color);
            if (color[3] >= 1) break;
          }
          return layers.reverse().reduce((under, layer) => over(layer, under), [255, 255, 255, 1]);
        };
        const luminance = (rgb: number[]) =>
          [0.2126, 0.7152, 0.0722].reduce((sum, weight, i) => {
            const value = rgb[i] / 255;
            return (
              sum + weight * (value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
            );
          }, 0);
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        const found: string[] = [];
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          const element = node.parentElement;
          if (!element || !node.textContent?.trim()) continue;
          const style = getComputedStyle(element);
          const background = backdrop(element);
          const [light, dark] = [
            luminance(over(parse(style.color), background)),
            luminance(background),
          ].sort((a, b) => b - a);
          const size = Number.parseFloat(style.fontSize);
          const isLarge = size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700);
          if ((light + 0.05) / (dark + 0.05) < (isLarge ? 3 : 4.5)) found.push(element.className);
        }
        return found;
      });
      if (low.length > 0)
        failures.push(
          `${await card.innerText()} / ${await swatch.getAttribute("aria-label")}: ${low[0]}`,
        );
    }
  }
  expect(failures).toEqual([]);
});

test("uses each template's fonts until the user overrides them", async ({ page }) => {
  // A font saved by an older version is dropped once so the template pairing shows.
  await page.addInitScript((resumeDataMap) => {
    if (sessionStorage.getItem("seeded")) return;
    sessionStorage.setItem("seeded", "1");
    localStorage.setItem(
      "resume-builder-state-v3",
      JSON.stringify({ resumeDataMap, templateId: "classic", resumeFont: { family: "Lato" } }),
    );
  }, data);
  const fontRequests: string[] = [];
  page.on("request", (request) => {
    if (/\.(woff2?|ttf)(\?|$)/.test(request.url())) fontRequests.push(request.url());
  });
  await page.goto("/");
  await page.getByRole("tab", { name: "Design" }).click();
  const font = page.getByRole("combobox", { name: "Font" });
  await expect(font).toContainText("Template fonts");
  await expect(page.locator("#resume-preview h1")).toHaveCSS("font-family", /EB Garamond/);
  await expect(page.locator("#resume-preview .resume-entry__subtitle").first()).toHaveCSS(
    "font-family",
    /Source Serif 4/,
  );
  await expect
    .poll(() => page.evaluate(() => document.fonts.check('16px "EB Garamond Variable"')))
    .toBe(true);

  await page.getByRole("button", { name: "Terminal", exact: true }).click();
  await expect(page.locator("#resume-preview h1")).toHaveCSS("font-family", /VT323/);

  await font.click();
  await page.getByRole("option", { name: "Lora", exact: true }).click();
  await expect(page.locator("#resume-preview h1")).toHaveCSS("font-family", /Lora Variable/);
  await page.reload();
  await page.getByRole("tab", { name: "Design" }).click();
  await expect(font).toContainText("Lora");

  await font.click();
  await page.getByRole("option", { name: "Template fonts" }).click();
  await expect(page.locator("#resume-preview h1")).toHaveCSS("font-family", /VT323/);

  // Every face comes from this site; nothing is requested from a font CDN.
  expect(fontRequests.length).toBeGreaterThan(0);
  const origin = new URL(page.url()).origin;
  expect(fontRequests.filter((url) => !url.startsWith(origin))).toEqual([]);
});

test("does not print headings for blank sections", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      "resume-builder-state-v3",
      JSON.stringify({
        resumeDataMap: {
          "en-US": {
            name: "Example",
            jobTitle: "Engineer",
            contact: [{ type: "email", value: "" }],
            personalDetails: { gender: " " },
            experience: [{ position: "", website: "https://example.com/unnamed" }],
            education: [{ degree: "" }],
            skills: [{ category: " ", items: [""] }],
            projects: [{ name: "" }],
            certifications: [{ name: "" }],
            licenses: [{ name: " " }],
            volunteering: [{ organization: "" }],
            interests: [""],
            customSections: [{ title: "Blank section", entries: [{ title: "" }] }],
          },
        },
      }),
    );
  });
  await page.goto("/");
  await expect(page.locator("#resume-preview h1")).toHaveText("Example");
  await expect(page.locator("#resume-preview h2")).toHaveCount(0);
});

test("imports the hospitality example and edits its licence and work details", async ({ page }) => {
  await page.goto("/");
  await page
    .getByRole("dialog")
    .locator('input[type="file"]')
    .setInputFiles({
      name: "hospitality.json",
      mimeType: "application/json",
      buffer: await readFile(new URL("../../../examples/hospitality.json", import.meta.url)),
    });
  const preview = page.locator("#resume-preview");
  await expect(preview).toContainText("Point-of-sale terminal");
  await expect(preview).toContainText("Evenings and weekends");
  await expect(preview).toContainText("Personal licence");

  await page.locator("summary:visible").filter({ hasText: "Licences and permits" }).click();
  await page.locator("summary:visible").filter({ hasText: "Personal licence" }).click();
  await page.getByRole("textbox", { name: "Licence or permit", exact: true }).fill("Venue licence");
  await expect(preview).toContainText("Venue licence");

  await page.locator("summary:visible").filter({ hasText: "Experience" }).click();
  await page.locator("summary:visible").filter({ hasText: "Front-of-house Supervisor" }).click();
  await page.getByRole("textbox", { name: "Industry", exact: true }).fill("Food service");
  await expect(preview).toContainText("Food service");
});

test("shows a photo only when one is uploaded, on every template", async ({ page }) => {
  test.setTimeout(180_000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
  const avatar = page.locator("#resume-preview .tpl__avatar");
  const cards = page.locator(".template-gallery__card");
  // Dispatched so 90 template switches do not each wait for scrolling into view.
  const pick = async (index: number) => {
    await cards.nth(index).dispatchEvent("click");
    // A switch waits for the template's fonts, which takes long on a loaded machine.
    await expect(cards.nth(index)).toHaveAttribute("aria-pressed", "true", { timeout: 20_000 });
  };
  await page.getByRole("tab", { name: "Design" }).click();
  const count = await cards.count();
  for (let index = 0; index < count; index++) {
    await pick(index);
    await expect(avatar).toHaveCount(0);
  }
  await page.getByRole("tab", { name: "Content" }).click();
  await expect(page.getByRole("tabpanel", { name: "Content" })).toBeVisible();
  await page.locator('input[accept="image/*"]').setInputFiles({
    name: "photo.svg",
    mimeType: "image/svg+xml",
    buffer: Buffer.from(
      '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="#357"/></svg>',
    ),
  });
  await page.getByRole("dialog").getByRole("button", { name: "Save" }).click();
  await page.getByRole("tab", { name: "Design" }).click();
  for (let index = 0; index < count; index++) {
    await pick(index);
    await expect(avatar.locator("img")).toBeVisible();
  }
});

test("adds and removes section icons on every template and remembers it", async ({ page }) => {
  test.setTimeout(180_000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
  await page.getByRole("tab", { name: "Design" }).click();
  const toggle = page.getByRole("switch", { name: "Section icons" });
  const titles = page.locator("#resume-preview h2");
  const icons = page.locator("#resume-preview h2 .tpl__section-icon");
  const cards = page.locator(".template-gallery__card");
  await toggle.click();
  for (const card of await cards.all()) {
    await card.dispatchEvent("click");
    await expect(card).toHaveAttribute("aria-pressed", "true");
    await expect(toggle).toBeChecked();
    await expect(icons).toHaveCount(await titles.count());
  }
  await toggle.click();
  await expect(icons).toHaveCount(0);
  await page.reload();
  await expect(page.locator("#resume-preview h2").first()).toBeVisible();
  await expect(icons).toHaveCount(0);
});

test("keeps names and section titles readable on every dark template", async ({ page }) => {
  test.setTimeout(180_000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
  await page.getByRole("tab", { name: "Design" }).click();
  await page.getByRole("switch", { name: "Dark resume" }).dispatchEvent("click");
  for (const card of await page.locator(".template-gallery__card").all()) {
    await card.dispatchEvent("click");
    await expect(card).toHaveAttribute("aria-pressed", "true");
    await expect(async () => {
      const faint = await page.locator("#resume-preview").evaluate((preview) => {
        const context = document.createElement("canvas").getContext("2d")!;
        // Painting every background from the page up blends translucent panels.
        const luminance = (colors: string[]) => {
          context.clearRect(0, 0, 1, 1);
          for (const color of ["#fff", ...colors]) {
            context.fillStyle = color;
            context.fillRect(0, 0, 1, 1);
          }
          const rgb = context.getImageData(0, 0, 1, 1).data;
          return [0.2126, 0.7152, 0.0722].reduce((sum, weight, index) => {
            const value = rgb[index] / 255;
            const linear = value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
            return sum + weight * linear;
          }, 0);
        };
        return [...preview.querySelectorAll("h1, h2")]
          .filter((heading) => {
            const layers: string[] = [];
            for (let node: Element | null = heading; node; node = node.parentElement) {
              layers.unshift(getComputedStyle(node).backgroundColor);
            }
            const back = luminance(layers);
            const front = luminance([...layers, getComputedStyle(heading).color]);
            return (Math.max(front, back) + 0.05) / (Math.min(front, back) + 0.05) < 3;
          })
          .map((heading) => heading.textContent);
      });
      expect(faint, await card.innerText()).toEqual([]);
    }).toPass({ timeout: 5000 });
  }
});
