import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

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

  const pdfPromise = page.waitForEvent("download", { timeout: 10_000 });
  await page.getByRole("button", { name: "Download PDF" }).click();
  const pdf = await readFile(await (await pdfPromise).path(), "latin1");
  for (const url of expectedUrls) expect(pdf).toContain(`/URI (${url})`);
});
