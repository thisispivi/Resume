import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { dependencies } from "../../package.json";

const notices = readFileSync(
  new URL("../../../../THIRD_PARTY_NOTICES.md", import.meta.url),
  "utf8",
);

describe("third-party notices", () => {
  it.each(Object.keys(dependencies).filter((name) => !name.startsWith("@fontsource")))(
    "has a section for %s",
    (name) => {
      expect(notices).toContain(`\n## ${name} `);
    },
  );
});
