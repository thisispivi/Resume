import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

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
    },
    experience: [
      {
        position: "Engineer",
        company: "Example Studio",
        website: "https://example.com/studio",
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
    "Work technology",
    ...Object.values(data["en-US"].personalDetails),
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
    for (const [label, href] of organizations) {
      await expect(preview.getByRole("link", { name: label, exact: true }), name).toHaveAttribute(
        "href",
        href,
      );
    }
    await expect(preview.getByText("Legacy Studio", { exact: true }), name).toBeVisible();
    await expect(preview.getByRole("link", { name: "Legacy Studio" }), name).toHaveCount(0);
    const pdfPromise = page.waitForEvent("download", { timeout: 10_000 });
    await page.getByRole("button", { name: "Download PDF" }).click();
    const pdf = await readFile(await (await pdfPromise).path(), "latin1");
    expect(pdf, name).toMatch(/^%PDF-/);
    expect(pdf, name).toContain("/URI (https://example.com/portfolio)");
    expect(pdf, name).toContain("/URI (https://example.com/credential)");
    for (const [, href] of organizations) expect(pdf, name).toContain(`/URI (${href})`);
  }
  expect(keyWarnings).toEqual([]);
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
