import { findFont } from "@/data/fonts";
import { CUSTOM_PALETTE_ID, THEME_PALETTES } from "@/data/palettes";
import { TEMPLATE_OPTIONS } from "@/data/templates";
import type { ResumeDataMap, TemplateId, ThemeColors, ThemePalette } from "@/types";
import { isRecord, validateResumeDataMap } from "@/utils/validateResumeData";
import { readCustomPalettes, readThemeColors } from "@/utils/validatePalettes";

export const STORAGE_KEY = "resume-builder-state-v3";

export interface PersistedBuilderState {
  resumeDataMap?: ResumeDataMap;
  resumeLocale?: string;
  templateId?: TemplateId;
  paletteId?: string;
  colors?: ThemeColors;
  customPalettes?: ThemePalette[];
  isResumeDark?: boolean;
  sectionIcons?: boolean | null;
  fontOverride?: string | null;
  isGuideDismissed?: boolean;
}

const isTemplateId = (value: unknown): value is TemplateId =>
  typeof value === "string" && TEMPLATE_OPTIONS.some((template) => template.id === value);

export function readPersistedState(): PersistedBuilderState {
  if (typeof window === "undefined") return {};

  try {
    const rawState = window.localStorage.getItem(STORAGE_KEY);
    if (!rawState) return {};

    const parsed: unknown = JSON.parse(rawState);
    if (!isRecord(parsed)) return {};
    const state: PersistedBuilderState = {};
    const resumeValidation = validateResumeDataMap(parsed.resumeDataMap);
    if (resumeValidation.data) state.resumeDataMap = resumeValidation.data;
    if (typeof parsed.pdfLocale === "string") state.resumeLocale = parsed.pdfLocale;
    if (isTemplateId(parsed.templateId)) state.templateId = parsed.templateId;
    const customPalettes = readCustomPalettes(parsed.customPalettes);
    if (customPalettes.length > 0) state.customPalettes = customPalettes;
    const colors = readThemeColors(parsed.colors);
    if (colors) state.colors = colors;
    // CUSTOM_PALETTE_ID marks unsaved edited colors, valid only when those colors came back too.
    if (
      typeof parsed.paletteId === "string" &&
      ((parsed.paletteId === CUSTOM_PALETTE_ID && colors) ||
        [...THEME_PALETTES, ...customPalettes].some((palette) => palette.id === parsed.paletteId))
    ) {
      state.paletteId = parsed.paletteId;
    }
    if (typeof parsed.isPdfDark === "boolean") state.isResumeDark = parsed.isPdfDark;
    if (typeof parsed.sectionIcons === "boolean") state.sectionIcons = parsed.sectionIcons;
    if (typeof parsed.isGuideDismissed === "boolean")
      state.isGuideDismissed = parsed.isGuideDismissed;
    // The old single `resumeFont` key is ignored on purpose: templates now ship their
    // own font pairings, so earlier saves start from the template's fonts.
    state.fontOverride = findFont(parsed.fontOverride)?.family ?? null;
    return state;
  } catch (error) {
    console.warn("Failed to restore saved resume builder state:", error);
    return {};
  }
}

export function savePersistedState(state: PersistedBuilderState) {
  const { resumeLocale, isResumeDark, ...data } = state;
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...data, pdfLocale: resumeLocale, isPdfDark: isResumeDark }),
    );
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
