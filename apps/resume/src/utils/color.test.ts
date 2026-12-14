import { describe, expect, it } from "vitest";
import { THEME_PALETTES } from "@/data/palettes";
import { RESUME_INK, WHITE, contrastRatio, readableOn, textOn } from "@/utils/color";

describe("textOn", () => {
  it("picks white on dark colors and the resume ink on light ones", () => {
    expect(textOn("#1e293b")).toBe(WHITE);
    expect(textOn("#ffe600")).toBe(RESUME_INK);
  });
});

describe("readableOn", () => {
  it("keeps colors that already read and darkens light ones on white", () => {
    expect(readableOn("#1d4ed8", "#ffffff")).toBe("#1d4ed8");
    const yellow = readableOn("#ffe600", "#ffffff");
    expect(yellow).not.toBe("#ffe600");
    expect(contrastRatio(yellow, "#ffffff")).toBeGreaterThanOrEqual(4.5);
  });

  it("lightens dark colors on a dark background", () => {
    const text = readableOn("#3b0764", "#111827");
    expect(contrastRatio(text, "#111827")).toBeGreaterThanOrEqual(4.5);
  });

  it("gives every palette readable secondary and accent text on its surface and primary", () => {
    for (const { colors } of THEME_PALETTES) {
      for (const color of [colors.secondary, colors.accent]) {
        for (const background of [colors.surface, colors.primary, "#1e293b"]) {
          expect(contrastRatio(readableOn(color, background), background)).toBeGreaterThanOrEqual(
            4.5,
          );
        }
      }
    }
  });
});
