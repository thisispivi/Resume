/// <reference types="node" />
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { TEMPLATE_OPTIONS } from "@/data/templates";

const COLOR_PATTERN = /--color-(primary|secondary|accent|background|surface|text)\b/g;

// These themes override the shared engine's corresponding color uses, or cover
// its paper with an opaque background. The browser test checks those overrides.
const OVERRIDDEN_SHARED_COLORS: Record<string, string[]> = {
  secondary: ["classic", "minimal", "swiss", "harvard", "terminal", "blueprint", "artdeco"],
  primary: [
    "minimal",
    "harvard",
    "ledger",
    "highlight",
    "plain",
    "neo",
    "newspaper",
    "receipt",
    "zine",
  ],
  surface: ["terminal", "newspaper", "blueprint", "artdeco", "cyberpunk", "pixel"],
};

function referencedColors(source: string) {
  const colors = new Set([...source.matchAll(COLOR_PATTERN)].map((match) => match[1]));
  if (/--secondary-ink/.test(source)) colors.add("secondary");
  if (/--accent-ink|--on-accent/.test(source)) colors.add("accent");
  if (/@include on-primary\b/.test(source)) colors.add("primary");
  return colors;
}

describe("template color declarations", () => {
  it("covers each theme reference and declares only colors referenced by its theme or shared engine", () => {
    const shared = [
      "../components/templates/ResumeTemplate.scss",
      "../components/organisms/ResumePreview.scss",
    ]
      .map((path) => readFileSync(new URL(path, import.meta.url), "utf8"))
      .join("\n");
    const common = referencedColors(shared);
    for (const template of TEMPLATE_OPTIONS) {
      const source = readFileSync(
        new URL(`../components/templates/themes/_${template.id}.scss`, import.meta.url),
        "utf8",
      );
      const themeColors = referencedColors(source);
      const declared = new Set<string>(template.colors);
      expect(declared.size, template.id).toBe(template.colors.length);
      const expected = new Set([
        ...themeColors,
        ...[...common].filter((color) => !OVERRIDDEN_SHARED_COLORS[color]?.includes(template.id)),
      ]);
      expect([...declared].sort(), template.id).toEqual([...expected].sort());
    }
  });
});
