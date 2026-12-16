import { addTransitionType, startTransition, useCallback, useEffect, useState } from "react";
import type { CSSProperties } from "react";
import {
  CUSTOM_PALETTE_ID,
  DARK_RESUME_SURFACE,
  SAVED_PALETTE_GROUP,
  SAVED_PALETTE_ID_PREFIX,
  THEME_PALETTES,
} from "@/data/palettes";
import { TEMPLATE_OPTIONS } from "@/data/templates";
import { RESUME_FONTS, buildFontStack, findFont, loadFont } from "@/data/fonts";
import type { PersistedBuilderState } from "@/context/resumeBuilderStorage";
import type { TemplateId, ThemeColors, ThemePalette } from "@/types";
import { readableOn, textOn } from "@/utils/color";

// Above the 4.5:1 minimum so text keeps it on tinted panels too.
const TEXT_CONTRAST = 5.5;

/** Template, palette, saved palettes, fonts and dark mode of the resume. */
export function useResumeStyle(initialState: PersistedBuilderState) {
  const [templateId, setTemplateId] = useState<TemplateId>(initialState.templateId ?? "modern");
  const [paletteId, setPaletteId] = useState(initialState.paletteId ?? THEME_PALETTES[0].id);
  const [colors, setColors] = useState<ThemeColors>(
    initialState.colors ?? THEME_PALETTES[0].colors,
  );
  const [customPalettes, setCustomPalettes] = useState<ThemePalette[]>(
    initialState.customPalettes ?? [],
  );
  // null keeps the template's own pairing; a family overrides both font roles.
  const [fontOverride, setFontOverride] = useState<string | null>(
    initialState.fontOverride ?? null,
  );
  const [isResumeDark, setIsResumeDark] = useState(initialState.isResumeDark ?? false);
  // null keeps the template's own choice.
  const [sectionIcons, setSectionIcons] = useState<boolean | null>(
    initialState.sectionIcons ?? null,
  );
  const [isFontLoading, setIsFontLoading] = useState(false);
  const [prevFontKey, setPrevFontKey] = useState<string | null>(null);

  const template =
    TEMPLATE_OPTIONS.find((option) => option.id === templateId) ?? TEMPLATE_OPTIONS[0];
  const overrideFont = findFont(fontOverride);
  const headingFont = overrideFont ?? findFont(template.fonts.heading) ?? RESUME_FONTS[0];
  const bodyFont = overrideFont ?? findFont(template.fonts.body) ?? RESUME_FONTS[0];
  const fontKey = `${headingFont.family}|${bodyFont.family}`;

  // Flag loading as soon as the fonts change, before the async load effect below runs.
  if (fontKey !== prevFontKey) {
    setPrevFontKey(fontKey);
    setIsFontLoading(true);
  }

  useEffect(() => {
    let isCurrent = true;
    void Promise.all([loadFont(headingFont), loadFont(bodyFont)]).then(() => {
      if (isCurrent) setIsFontLoading(false);
    });
    return () => {
      isCurrent = false;
    };
  }, [headingFont, bodyFont]);

  const resumeSurface = isResumeDark ? DARK_RESUME_SURFACE : colors.surface;
  const themeStyle = {
    "--color-primary": colors.primary,
    "--color-secondary": colors.secondary,
    "--color-accent": colors.accent,
    "--color-background": isResumeDark ? undefined : colors.background,
    "--color-surface": isResumeDark ? undefined : colors.surface,
    "--color-text": isResumeDark ? undefined : colors.text,
    // A dark primary disappears on the dark page, so text and rules use this instead.
    "--primary-ink": readableOn(colors.primary, resumeSurface, TEXT_CONTRAST),
    "--secondary-ink": readableOn(colors.secondary, resumeSurface, TEXT_CONTRAST),
    "--secondary-ink-on-primary": readableOn(colors.secondary, colors.primary, TEXT_CONTRAST),
    "--accent-ink": readableOn(colors.accent, resumeSurface, TEXT_CONTRAST),
    "--accent-ink-on-primary": readableOn(colors.accent, colors.primary, TEXT_CONTRAST),
    "--on-accent": textOn(colors.accent),
    "--font-heading": buildFontStack(headingFont),
    "--font-body": buildFontStack(bodyFont),
  } as CSSProperties;

  const handlePaletteChange = useCallback((palette: ThemePalette) => {
    startTransition(() => {
      addTransitionType("resume-switch");
      setPaletteId(palette.id);
      setColors(palette.colors);
    });
  }, []);

  const handleTemplateChange = useCallback((id: TemplateId) => {
    startTransition(() => {
      addTransitionType("resume-switch");
      setTemplateId(id);
    });
  }, []);

  const activeCustomPalette = customPalettes.find((palette) => palette.id === paletteId) ?? null;

  // Editing a saved palette updates it; editing a built-in one starts an unsaved copy.
  const handleColorsChange = useCallback(
    (nextColors: ThemeColors) => {
      setColors(nextColors);
      if (activeCustomPalette) {
        setCustomPalettes((prev) =>
          prev.map((palette) =>
            palette.id === activeCustomPalette.id ? { ...palette, colors: nextColors } : palette,
          ),
        );
      } else {
        setPaletteId(CUSTOM_PALETTE_ID);
      }
    },
    [activeCustomPalette],
  );

  const handleSavePalette = useCallback(
    (name: string) => {
      const palette: ThemePalette = {
        id: `${SAVED_PALETTE_ID_PREFIX}${crypto.randomUUID()}`,
        name: name.trim(),
        colors,
        group: SAVED_PALETTE_GROUP,
      };
      setCustomPalettes((prev) => [...prev, palette]);
      setPaletteId(palette.id);
    },
    [colors],
  );

  const handleRenamePalette = useCallback(
    (name: string) => {
      if (!activeCustomPalette) return;
      setCustomPalettes((prev) =>
        prev.map((palette) =>
          palette.id === activeCustomPalette.id ? { ...palette, name } : palette,
        ),
      );
    },
    [activeCustomPalette],
  );

  const handleDeletePalette = useCallback(() => {
    if (!activeCustomPalette) return;
    setCustomPalettes((prev) => prev.filter((palette) => palette.id !== activeCustomPalette.id));
    setPaletteId(CUSTOM_PALETTE_ID);
  }, [activeCustomPalette]);

  // Imported palettes replace saved ones with the same id and add the rest.
  const mergeImportedPalettes = useCallback((imported: ThemePalette[]) => {
    if (imported.length === 0) return;
    setCustomPalettes((prev) => [
      ...prev.filter((palette) => !imported.some((item) => item.id === palette.id)),
      ...imported,
    ]);
  }, []);

  return {
    activeCustomPalette,
    colors,
    customPalettes,
    fontOverride,
    handleColorsChange,
    handleDeletePalette,
    handlePaletteChange,
    handleRenamePalette,
    handleSavePalette,
    handleTemplateChange,
    isFontLoading,
    isResumeDark,
    mergeImportedPalettes,
    paletteId,
    sectionIcons,
    setFontOverride,
    setSectionIcons,
    template,
    templateId,
    themeStyle,
    toggleResumeDark: () => setIsResumeDark((prev) => !prev),
  };
}
