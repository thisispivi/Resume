import { expect, test } from "@playwright/test";

test("the development server refuses repository files outside the app", async ({ request }) => {
  const repositoryReadme = new URL("../../../README.md", import.meta.url);
  const response = await request.get(`/@fs${repositoryReadme.pathname}`);
  expect(response.status()).toBe(403);
  expect((await request.get("/")).ok()).toBe(true);
});
