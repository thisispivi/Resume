import { SAVED_PALETTE_GROUP, SAVED_PALETTE_ID_PREFIX } from "@/data/palettes";
import type { ThemeColors, ThemePalette } from "@/types";
import { isRecord } from "@/utils/validateResumeData";

const COLOR_KEYS: (keyof ThemeColors)[] = [
  "primary",
  "secondary",
  "accent",
  "background",
  "surface",
  "text",
];
// The color picker reads and writes only six-digit hex values.
const HEX_COLOR = /^#[\da-f]{6}$/i;
const MAX_NAME_LENGTH = 40;

/** Returns the six theme colors, lowercased, or null when any is missing or not hex. */
export const readThemeColors = (value: unknown): ThemeColors | null => {
  if (!isRecord(value)) return null;
  const colors: Partial<ThemeColors> = {};
  for (const key of COLOR_KEYS) {
    const color = value[key];
    if (typeof color !== "string" || !HEX_COLOR.test(color)) return null;
    colors[key] = color.toLowerCase();
  }
  return colors as ThemeColors;
};

/** Keeps the valid user palettes from stored or imported data and drops the rest. */
export const readCustomPalettes = (value: unknown): ThemePalette[] => {
  if (!Array.isArray(value)) return [];
  const ids = new Set<string>();
  return value.flatMap((item) => {
    if (
      !isRecord(item) ||
      typeof item.id !== "string" ||
      !item.id.startsWith(SAVED_PALETTE_ID_PREFIX)
    ) {
      return [];
    }
    const colors = readThemeColors(item.colors);
    const name = typeof item.name === "string" ? item.name.trim().slice(0, MAX_NAME_LENGTH) : "";
    if (!colors || !name || ids.has(item.id)) return [];
    ids.add(item.id);
    return [{ id: item.id, name, colors, group: SAVED_PALETTE_GROUP }];
  });
};
