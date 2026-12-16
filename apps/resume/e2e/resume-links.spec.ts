import { expect, test } from "@playwright/test";
import { printPdf } from "./printPdf";

test("normalizes bare resume links in the preview and exported PDF", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      "resume-builder-state-v3",
      JSON.stringify({
        resumeDataMap: {
          "en-US": {
            name: "Example",
            jobTitle: "Engineer",
            contact: [{ type: "website", value: "example.com/contact" }],
            projects: [
              { name: "Bare domain", link: "example.com/project" },
              { name: "Existing scheme", link: "http://example.com/unchanged" },
              { name: "Email", link: "mailto:resume@example.com" },
            ],
            publications: [{ title: "Publication", link: "example.org/paper" }],
            certifications: [{ name: "Certification", link: "example.net/credential" }],
          },
        },
      }),
    );
  });
  await page.goto("/");
  const expectedUrls = [
    "https://example.com/contact",
    "https://example.com/project",
    "http://example.com/unchanged",
    "mailto:resume@example.com",
    "https://example.org/paper",
    "https://example.net/credential",
  ];
  const links = await page
    .locator("#resume-preview a")
    .evaluateAll((anchors) =>
      anchors.map((anchor) => (anchor instanceof HTMLAnchorElement ? anchor.href : "")),
    );
  expect(links.sort()).toEqual(expectedUrls.toSorted());

  const { pdf } = await printPdf(page);
  for (const url of expectedUrls) expect(pdf).toContain(`/URI (${url})`);
});

test("edits an imported organization's website and only links valid HTTP addresses", async ({
  page,
}) => {
  const outboundRequests: string[] = [];
  await page.route("https://example.com/**", (route) => {
    outboundRequests.push(route.request().url());
    return route.abort();
  });
  await page.goto("/");
  await page
    .getByRole("dialog")
    .locator('input[type="file"]')
    .setInputFiles({
      name: "resume.json",
      mimeType: "application/json",
      buffer: Buffer.from(
        JSON.stringify({
          en: {
            name: "Link fixture",
            contact: [],
            experience: [
              {
                company: "Example Studio",
                position: "Engineer",
                website: "https://example.com/old",
              },
            ],
          },
        }),
      ),
    });
  const preview = page.locator("#resume-preview");
  const company = preview.getByRole("link", { name: "Example Studio" });
  await expect(company).toHaveAttribute("href", "https://example.com/old");
  await page.locator("summary:visible").filter({ hasText: "Experience" }).click();
  await page.locator("summary:visible").filter({ hasText: "Engineer" }).click();

  const website = page.getByRole("textbox", { name: "Website", exact: true });
  await expect(website).toHaveValue("https://example.com/old");
  await website.fill("ftp://example.com/invalid");
  await expect(website).toHaveAttribute("aria-invalid", "true");
  await expect(company).toHaveCount(0);
  await expect(preview.getByText("Example Studio", { exact: true })).toBeVisible();

  await website.fill("https://example.com/new");
  await expect(website).not.toHaveAttribute("aria-invalid", "true");
  await expect(company).toHaveAttribute("href", "https://example.com/new");
  await website.clear();
  await expect(website).not.toHaveAttribute("aria-invalid", "true");
  await expect(company).toHaveCount(0);
  expect(outboundRequests).toEqual([]);
});

test("shows links with other schemes as text, in the preview and the PDF", async ({ page }) => {
  const unsafe = ["file:///C:/notes.txt", "data:text/plain,hello", "ms-msdt:/id"];
  await page.addInitScript((values) => {
    localStorage.setItem(
      "resume-builder-state-v3",
      JSON.stringify({
        resumeDataMap: {
          "en-US": {
            name: "Example",
            jobTitle: "Engineer",
            contact: values.map((value) => ({ type: "website", value })),
            projects: values.map((link) => ({ name: link, link })),
          },
        },
      }),
    );
  }, unsafe);
  await page.goto("/");
  const preview = page.locator("#resume-preview");
  await expect(preview.getByText("ms-msdt:/id").first()).toBeVisible();
  await expect(preview.locator("a")).toHaveCount(0);

  const { pdf } = await printPdf(page);
  expect(pdf).not.toContain("/URI");
});
