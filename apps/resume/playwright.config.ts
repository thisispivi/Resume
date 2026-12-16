import { defineConfig } from "@playwright/test";

// The suite runs against the built app, as deployed. The dev server is only
// started for the test of what it refuses to serve.
const appURL = "http://127.0.0.1:4173";
const devURL = "http://127.0.0.1:4174";
const devOnly = /dev-boundary\.spec\.ts/;

export default defineConfig({
  testDir: "./e2e",
  use: { trace: "retain-on-failure" },
  projects: [
    { name: "app", testIgnore: devOnly, use: { baseURL: appURL } },
    { name: "dev-server", testMatch: devOnly, use: { baseURL: devURL } },
  ],
  webServer: [
    {
      command:
        "pnpm exec vite build --configLoader native && pnpm exec vite preview --host 127.0.0.1 --port 4173 --strictPort",
      url: appURL,
      timeout: 180_000,
    },
    { command: "pnpm exec vite --host 127.0.0.1 --port 4174 --strictPort", url: devURL },
  ],
});
