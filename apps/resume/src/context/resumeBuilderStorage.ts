import { GOOGLE_FONTS } from "@/data/fonts";
import type { GoogleFont } from "@/data/fonts";
import { THEME_PALETTES } from "@/data/palettes";
import { TEMPLATE_OPTIONS } from "@/data/templates";
import type { ResumeDataMap, TemplateId, ThemeColors } from "@/types";
import { validateResumeDataMap } from "@/utils/validateResumeData";

const STORAGE_KEY = "resume-builder-state-v3";

export interface PersistedBuilderState {
  resumeDataMap?: ResumeDataMap;
  pdfLocale?: string;
  templateId?: TemplateId;
  paletteId?: string;
  colors?: ThemeColors;
  isPdfDark?: boolean;
  resumeFont?: GoogleFont;
}

const isThemeColors = (value: unknown): value is ThemeColors => {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const colors = value as Record<keyof ThemeColors, unknown>;
  return ["primary", "secondary", "accent", "background", "surface", "text"].every(
    (key) => typeof colors[key as keyof ThemeColors] === "string",
  );
};

const isTemplateId = (value: unknown): value is TemplateId =>
  typeof value === "string" && TEMPLATE_OPTIONS.some((template) => template.id === value);

const findFont = (value: unknown) => {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return undefined;
  const candidate = value as Partial<GoogleFont>;
  return GOOGLE_FONTS.find((font) => font.family === candidate.family);
};

export const readPersistedState = (): PersistedBuilderState => {
  if (typeof window === "undefined") return {};

  try {
    const rawState = window.localStorage.getItem(STORAGE_KEY);
    if (!rawState) return {};

    const parsed = JSON.parse(rawState) as Record<string, unknown>;
    const state: PersistedBuilderState = {};
    const resumeValidation = validateResumeDataMap(parsed.resumeDataMap);
    if (resumeValidation.data) state.resumeDataMap = resumeValidation.data;
    if (typeof parsed.pdfLocale === "string") state.pdfLocale = parsed.pdfLocale;
    if (isTemplateId(parsed.templateId)) state.templateId = parsed.templateId;
    if (
      typeof parsed.paletteId === "string" &&
      THEME_PALETTES.some((palette) => palette.id === parsed.paletteId)
    ) {
      state.paletteId = parsed.paletteId;
    }
    if (isThemeColors(parsed.colors)) state.colors = parsed.colors;
    if (typeof parsed.isPdfDark === "boolean") state.isPdfDark = parsed.isPdfDark;
    state.resumeFont = findFont(parsed.resumeFont);
    return state;
  } catch (error) {
    console.warn("Failed to restore saved resume builder state:", error);
    return {};
  }
};

export function savePersistedState(state: PersistedBuilderState) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function clearPersistedState() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
