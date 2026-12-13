import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

const data = {
  "en-US": {
    name: "Template fixture",
    jobTitle: "Engineer",
    contact: [],
    experience: [{ position: "Engineer", company: "Example Studio", startDate: "2020-03" }],
    education: [
      {
        degree: "Master of Science",
        institution: "Example University",
        field: "Applied Mathematics",
        grades: "Distinction",
        thesis: "Numerical Methods",
        highlights: ["Research grant"],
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
      { name: "Example Certification", expiryDate: "2028-04", credentialId: "CERT-123" },
    ],
    languages: [{ language: "English", proficiency: "Native" }, { language: "English" }],
    skills: [
      { category: "Engineering", items: ["Testing", "Testing", ""] },
      { category: "Engineering", items: ["Testing"] },
    ],
    interests: ["Urban sketching", "Urban sketching"],
  },
};

test("renders the resume fields consistently in all 15 templates", async ({ page }) => {
  test.setTimeout(60_000);
  const keyWarnings: string[] = [];
  page.on("console", (message) => {
    if (message.text().includes("same key")) keyWarnings.push(message.text());
  });
  await page.route(/https:\/\/fonts\.(googleapis|gstatic)\.com\//, (route) => route.abort());
  await page.addInitScript((resumeDataMap) => {
    localStorage.setItem("resume-builder-state-v3", JSON.stringify({ resumeDataMap }));
  }, data);
  await page.goto("/");
  await page.getByRole("tab", { name: "Design" }).click();
  const templates = page.locator(".template-gallery__card");
  await expect(templates).toHaveCount(15);
  const preview = page.locator("#resume-preview");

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
  ];
  for (const template of await templates.all()) {
    const name = await template.innerText();
    await template.click();
    for (const value of fields) {
      await expect(preview, name).toContainText(value);
    }
    await expect(
      preview.getByRole("link", { name: "https://example.com/portfolio" }),
      name,
    ).toHaveAttribute("href", "https://example.com/portfolio");
    const pdfPromise = page.waitForEvent("download", { timeout: 10_000 });
    await page.getByRole("button", { name: "Download PDF" }).click();
    const pdf = await readFile(await (await pdfPromise).path(), "latin1");
    expect(pdf, name).toMatch(/^%PDF-/);
    expect(pdf, name).toContain("/URI (https://example.com/portfolio)");
  }
  expect(keyWarnings).toEqual([]);
});
