import { describe, expect, it } from "vitest";
import { readCustomPalettes, readThemeColors } from "@/utils/validatePalettes";

const colors = {
  primary: "#112233",
  secondary: "#445566",
  accent: "#FF8800",
  background: "#f0f0f0",
  surface: "#ffffff",
  text: "#111111",
};

describe("readThemeColors", () => {
  it("accepts six hex colors and lowercases them", () => {
    expect(readThemeColors(colors)?.accent).toBe("#ff8800");
  });

  it("rejects missing or non-hex colors", () => {
    expect(readThemeColors({ ...colors, text: "red" })).toBeNull();
    expect(readThemeColors({ ...colors, surface: undefined })).toBeNull();
  });
});

describe("readCustomPalettes", () => {
  it("keeps valid palettes and drops invalid ones and duplicates", () => {
    const palettes = readCustomPalettes([
      { id: "custom-a", name: "  Mine  ", colors },
      { id: "custom-a", name: "Copy", colors },
      { id: "ink-coral", name: "Built-in id", colors },
      { id: "custom-b", name: "", colors },
      { id: "custom-c", name: "Broken", colors: { ...colors, primary: "#123" } },
      "not a palette",
    ]);
    expect(palettes).toEqual([
      { id: "custom-a", name: "Mine", colors: { ...colors, accent: "#ff8800" }, group: "custom" },
    ]);
  });

  it("returns an empty list for anything but an array", () => {
    expect(readCustomPalettes({ id: "custom-a" })).toEqual([]);
    expect(readCustomPalettes(undefined)).toEqual([]);
  });
});
