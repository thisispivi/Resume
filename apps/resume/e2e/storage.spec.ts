import { expect, test } from "@playwright/test";

test("persists the latest edit when reloading before autosave runs", async ({ page }) => {
  await page.addInitScript(() => {
    const setItem = Storage.prototype.setItem.bind(window.localStorage);
    Storage.prototype.setItem = function (key, value) {
      setItem(key, value);
      if (key === "resume-builder-state-v3") {
        const writes = Number(document.documentElement.dataset.resumeWrites ?? "0");
        document.documentElement.dataset.resumeWrites = String(writes + 1);
      }
    };
  });
  await page.clock.install();
  await page.goto("/");
  await page.getByRole("button", { name: "Start blank" }).click();
  const name = page.getByRole("textbox", { name: "Full name" });
  await name.fill("Saved draft");
  const savedDraft = () => page.evaluate(() => localStorage.getItem("resume-builder-state-v3"));
  await expect.poll(savedDraft).toContain("Saved draft");

  const now = await page.evaluate(() => Date.now());
  await page.clock.pauseAt(now + 100);
  const writes = await page.locator("html").getAttribute("data-resume-writes");
  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent("pagehide")));
  await expect(page.locator("html")).toHaveAttribute("data-resume-writes", writes ?? "");

  await name.fill("Backgrounded draft");
  expect(await savedDraft()).toContain("Saved draft");
  await page.evaluate(() => {
    Object.defineProperty(document, "visibilityState", { configurable: true, value: "hidden" });
    document.dispatchEvent(new Event("visibilitychange"));
    Reflect.deleteProperty(document, "visibilityState");
  });
  expect(await savedDraft()).toContain("Backgrounded draft");

  await name.fill("Latest draft");
  expect(await savedDraft()).toContain("Backgrounded draft");
  await page.reload();
  await expect(name).toHaveValue("Latest draft");
});

test("announces a failed resume save and keeps the editor usable", async ({ page }) => {
  await page.addInitScript(() => {
    const setItem = window.localStorage.setItem.bind(window.localStorage);
    Storage.prototype.setItem = function (key, value) {
      if (key === "resume-builder-state-v3") {
        throw new DOMException("Test quota exceeded", "QuotaExceededError");
      }
      return setItem(key, value);
    };
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
  await page.getByRole("textbox", { name: "Full name" }).fill("Edited while storage was full");
  const warning = page.getByRole("alert").filter({ hasText: "Export your resume data" });
  await expect(warning).toBeVisible();
  await expect(page.locator("#resume-preview")).toContainText("Edited while storage was full");

  await page.getByRole("button", { name: "Settings" }).click();
  await page.getByRole("combobox", { name: "App language" }).click();
  await page.getByRole("option", { name: "Italiano" }).click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("alert").filter({ hasText: "Esporta i dati del CV" })).toBeVisible();
});

test("starts and can switch theme when access to browser storage is blocked", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("Test storage blocked", "SecurityError");
      },
    });
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Edit the example" }).click();
  await expect(page.getByRole("textbox", { name: "Full name" })).toBeVisible();
  await expect(
    page.getByRole("alert").filter({ hasText: "Export your resume data" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Settings" }).click();
  await page.getByRole("switch", { name: "Dark mode" }).click();
  await page.keyboard.press("Escape");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("keeps the existing storage keys for resume language and dark mode", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      "resume-builder-state-v3",
      JSON.stringify({
        pdfLocale: "it-IT",
        isPdfDark: true,
        resumeDataMap: {
          "en-US": { name: "English example" },
          "it-IT": { name: "Esempio italiano" },
        },
      }),
    );
  });
  await page.goto("/");
  const resume = page.locator("#resume-preview");
  await expect(resume).toHaveAttribute("lang", "it-IT");
  await expect(resume.getByRole("heading", { name: "Esempio italiano" })).toBeVisible();

  await page.getByRole("tab", { name: "Design" }).click();
  const mode = page.getByRole("switch", { name: "Dark resume" });
  await expect(mode).toHaveAttribute("aria-checked", "true");
  await mode.click();
  await expect
    .poll(() =>
      page.evaluate(() => {
        const saved: unknown = JSON.parse(localStorage.getItem("resume-builder-state-v3") ?? "{}");
        return saved;
      }),
    )
    .toMatchObject({ pdfLocale: "it-IT", isPdfDark: false });
});
