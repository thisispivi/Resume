import {
  addTransitionType,
  startTransition,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
} from "react";
import type { CSSProperties } from "react";
import { useTranslation } from "react-i18next";
import rawData from "@/assets/template/data.json";
import type { WorkspaceTab } from "@/data/workspaceTabs";
import { GUIDE_STEPS } from "@/data/guideSteps";
import type { GuideStepId } from "@/data/guideSteps";
import { THEME_PALETTES } from "@/data/palettes";
import { TEMPLATE_OPTIONS } from "@/data/templates";
import { RESUME_FONTS, buildFontStack, findFont, loadFont } from "@/data/fonts";
import { DEFAULT_LOCALE } from "@/i18n";
import {
  clearPersistedState,
  readPersistedState,
  savePersistedState,
} from "@/context/resumeBuilderStorage";
import type { PersistedBuilderState } from "@/context/resumeBuilderStorage";
import { useTheme } from "@/context/useTheme";
import type { ResumeData, ResumeDataMap, TemplateId, ThemeColors, ThemePalette } from "@/types";
import {
  buildBlankResumeData,
  buildPdfFileName,
  buildResumeTemplate,
  downloadJsonFile,
  getFirstLocale,
} from "@/utils/resume";
import { RESUME_INK, contrastRatio, readableOn } from "@/utils/color";
import { validateResumeDataMap } from "@/utils/validateResumeData";
import { readCustomPalettes } from "@/utils/validatePalettes";

// Matches --color-surface under [data-theme="dark"] in the shared tokens.
const DARK_RESUME_SURFACE = "#1e293b";
// Above the 4.5:1 minimum so text keeps it on tinted panels too.
const TEXT_CONTRAST = 5;

const bundledResume = validateResumeDataMap(rawData);
if (!bundledResume.data) throw new Error("The bundled resume data is invalid.");
const DEFAULT_DATA = bundledResume.data;

const isRecordLike = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/**
 * Opens and focuses an editor section once its tab panel is visible; the tab
 * switch runs in a transition, so the panel can take a few frames to show.
 */
function revealSection(id: string, attempt = 0) {
  const section = document.getElementById(id);
  if (section instanceof HTMLDetailsElement && section.offsetParent !== null) {
    section.open = true;
    section.scrollIntoView({ block: "start" });
    section.querySelector("summary")?.focus();
  } else if (attempt < 30) {
    requestAnimationFrame(() => revealSection(id, attempt + 1));
  }
}

/** Delay before persisting to localStorage, so typing does not write on every keystroke. */
const PERSIST_DELAY_MS = 400;

export function useResumeBuilder() {
  const { t, i18n } = useTranslation();
  const [initialState] = useState(readPersistedState);
  const initialDataMap = initialState.resumeDataMap ?? DEFAULT_DATA;

  const [resumeDataMap, setResumeDataMap] = useState<ResumeDataMap>(initialDataMap);
  const [resumeLocale, setResumeLocale] = useState<string>(
    initialState.resumeLocale ?? getFirstLocale(initialDataMap, DEFAULT_LOCALE),
  );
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

  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>("content");
  const [hasVisitedDesign, setHasVisitedDesign] = useState(false);
  const [hasDownloaded, setHasDownloaded] = useState(false);
  const [isPreviewVisible, setIsPreviewVisible] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [uploadErrorKey, setUploadErrorKey] = useState<
    "uploadErrorInvalid" | "uploadErrorInvalidLocale" | null
  >(null);
  const uploadError = uploadErrorKey ? t(uploadErrorKey) : null;
  const [hasStorageError, setHasStorageError] = useState(false);
  const [hasPdfExportError, setHasPdfExportError] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isFontLoading, setIsFontLoading] = useState(false);
  const [prevFontKey, setPrevFontKey] = useState<string | null>(null);
  const [isStartOpen, setIsStartOpen] = useState(() => !initialState.resumeDataMap);

  const { isDark, toggleDark } = useTheme();
  const appLocale = i18n.language;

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

  const availableLocales = useMemo(() => Object.keys(resumeDataMap), [resumeDataMap]);

  const activeResumeLocale = availableLocales.includes(resumeLocale)
    ? resumeLocale
    : getFirstLocale(resumeDataMap, DEFAULT_LOCALE);

  const resumeData = resumeDataMap[activeResumeLocale] ?? resumeDataMap[availableLocales[0]];

  // Arm the save listeners as soon as the draft commits, before navigation can start.
  useLayoutEffect(() => {
    const state: PersistedBuilderState = {
      resumeDataMap,
      resumeLocale: activeResumeLocale,
      templateId,
      paletteId,
      colors,
      customPalettes,
      isResumeDark,
      fontOverride,
    };
    let timer: number | undefined = window.setTimeout(savePendingDraft, PERSIST_DELAY_MS);

    function savePendingDraft() {
      if (timer === undefined) return;
      window.clearTimeout(timer);
      timer = undefined;
      setHasStorageError(!savePersistedState(state));
    }

    // Saving on hide covers mobile browsers that may terminate a backgrounded tab.
    function saveBeforeLeaving() {
      if (!isStartOpen) savePendingDraft();
    }

    function saveWhenHidden() {
      if (document.visibilityState === "hidden") saveBeforeLeaving();
    }

    window.addEventListener("pagehide", saveBeforeLeaving);
    document.addEventListener("visibilitychange", saveWhenHidden);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pagehide", saveBeforeLeaving);
      document.removeEventListener("visibilitychange", saveWhenHidden);
    };
  }, [
    activeResumeLocale,
    colors,
    customPalettes,
    isResumeDark,
    isStartOpen,
    paletteId,
    resumeDataMap,
    fontOverride,
    templateId,
  ]);

  const resumeSurface = isResumeDark ? DARK_RESUME_SURFACE : colors.surface;
  const pdfThemeStyle = {
    "--color-primary": colors.primary,
    "--color-secondary": colors.secondary,
    "--color-accent": colors.accent,
    "--color-background": isResumeDark ? undefined : colors.background,
    "--color-surface": isResumeDark ? undefined : colors.surface,
    "--color-text": isResumeDark ? undefined : colors.text,
    "--secondary-ink": readableOn(colors.secondary, resumeSurface, TEXT_CONTRAST),
    "--secondary-ink-on-primary": readableOn(colors.secondary, colors.primary, TEXT_CONTRAST),
    "--accent-ink": readableOn(colors.accent, resumeSurface, TEXT_CONTRAST),
    "--accent-ink-on-primary": readableOn(colors.accent, colors.primary, TEXT_CONTRAST),
    // Labels on the accent pick dark ink or white, whichever reads better.
    "--on-accent":
      contrastRatio("#ffffff", colors.accent) > contrastRatio(RESUME_INK, colors.accent)
        ? "#ffffff"
        : RESUME_INK,
    "--font-heading": buildFontStack(headingFont),
    "--font-body": buildFontStack(bodyFont),
  } as CSSProperties;

  const importJson = useCallback(async (file: File | null) => {
    if (!file) return false;
    try {
      const parsed: unknown = JSON.parse(await file.text());
      const validation = validateResumeDataMap(parsed);
      if (validation.errors.length > 0 || !validation.data) {
        setUploadErrorKey(
          validation.hasInvalidLocale ? "uploadErrorInvalidLocale" : "uploadErrorInvalid",
        );
        return false;
      }
      setUploadErrorKey(null);
      // Imported palettes replace saved ones with the same id and add the rest.
      const imported = isRecordLike(parsed) ? readCustomPalettes(parsed._palettes) : [];
      if (imported.length > 0) {
        setCustomPalettes((prev) => [
          ...prev.filter((palette) => !imported.some((item) => item.id === palette.id)),
          ...imported,
        ]);
      }
      setResumeDataMap(validation.data);
      setResumeLocale(getFirstLocale(validation.data, DEFAULT_LOCALE));
      return true;
    } catch (error) {
      console.error("Failed to parse uploaded JSON:", error);
      setUploadErrorKey("uploadErrorInvalid");
      return false;
    }
  }, []);

  const handleResumeChange = useCallback(
    (updated: ResumeData) => {
      setResumeDataMap((prev) => ({ ...prev, [activeResumeLocale]: updated }));
    },
    [activeResumeLocale],
  );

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
        setPaletteId("custom");
      }
    },
    [activeCustomPalette],
  );

  const handleSavePalette = useCallback(
    (name: string) => {
      const palette: ThemePalette = {
        id: `custom-${crypto.randomUUID()}`,
        name: name.trim(),
        colors,
        group: "custom",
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
    setPaletteId("custom");
  }, [activeCustomPalette]);

  const handleAddLocale = useCallback(
    (locale: string) => {
      if (!locale || resumeDataMap[locale]) return;
      setResumeDataMap((prev) => ({
        ...prev,
        [locale]: structuredClone(prev[activeResumeLocale] ?? buildBlankResumeData()),
      }));
      setResumeLocale(locale);
    },
    [activeResumeLocale, resumeDataMap],
  );

  const handleRemoveLocale = useCallback(
    (locale: string) => {
      if (Object.keys(resumeDataMap).length <= 1) return;

      const next = { ...resumeDataMap };
      delete next[locale];
      setResumeDataMap(next);
      setResumeLocale(getFirstLocale(next, DEFAULT_LOCALE));
    },
    [resumeDataMap],
  );

  const handleReset = useCallback(() => {
    setHasStorageError(!clearPersistedState());
    setUploadErrorKey(null);
    setResumeDataMap(DEFAULT_DATA);
    setResumeLocale(getFirstLocale(DEFAULT_DATA, DEFAULT_LOCALE));
    setIsStartOpen(true);
  }, []);

  const handleStartBlank = useCallback(() => {
    const blankLocale = getFirstLocale(resumeDataMap, DEFAULT_LOCALE);
    setResumeDataMap({ [blankLocale]: buildBlankResumeData() });
    setResumeLocale(blankLocale);
    setUploadErrorKey(null);
    setIsStartOpen(false);
    setWorkspaceTab("content");
  }, [resumeDataMap]);

  const handleUseExample = useCallback(() => {
    setUploadErrorKey(null);
    setIsStartOpen(false);
  }, []);

  const handleStartImport = useCallback(
    async (file: File | null) => {
      if (await importJson(file)) setIsStartOpen(false);
    },
    [importJson],
  );

  const handleDownloadPdf = useCallback(async () => {
    setHasPdfExportError(false);
    setIsDownloading(true);
    try {
      const { generateResumePdf } = await import("@/utils/pdf");
      await generateResumePdf({
        elementId: "resume-preview",
        fileName: buildPdfFileName(resumeData?.name ?? ""),
      });
      setHasDownloaded(true);
    } catch (error) {
      console.error("PDF generation failed:", error);
      setHasPdfExportError(true);
    } finally {
      setIsDownloading(false);
    }
  }, [resumeData]);

  const handleSelectTab = useCallback((tab: WorkspaceTab) => {
    if (tab === "design") setHasVisitedDesign(true);
    startTransition(() => {
      addTransitionType("workspace-tab");
      setWorkspaceTab(tab);
      setIsPreviewVisible(false);
    });
  }, []);

  const handleGuideSelect = useCallback(
    (id: GuideStepId) => {
      if (id === "download") {
        void handleDownloadPdf();
      } else if (id === "style") {
        handleSelectTab("design");
      } else {
        handleSelectTab("content");
        revealSection(`section-${id}`);
      }
    },
    [handleDownloadPdf, handleSelectTab],
  );

  const guideProgress = { hasVisitedDesign, hasDownloaded };

  return {
    activeResumeLocale,
    guide: {
      doneIds: resumeData
        ? GUIDE_STEPS.filter((step) => step.isDone(resumeData, guideProgress)).map(
            (step) => step.id,
          )
        : [],
      onSelect: handleGuideSelect,
    },
    dismissPdfExportError: () => setHasPdfExportError(false),
    hasPdfExportError,
    hasStorageError,
    isPreviewVisible,
    resumeData,
    onResumeChange: handleResumeChange,
    templateId,
    navbar: {
      isDownloading,
      onDownloadPdf: () => void handleDownloadPdf(),
      onOpenSettings: () => setIsSettingsOpen(true),
    },
    settings: {
      appLocale,
      isDark,
      isOpen: isSettingsOpen,
      onAppLocaleChange: (locale: string) => void i18n.changeLanguage(locale),
      onClose: () => setIsSettingsOpen(false),
      onToggleDark: toggleDark,
    },
    designPanel: {
      colors,
      fontOverride,
      isResumeDark,
      activeCustomPalette,
      onColorsChange: handleColorsChange,
      onDeletePalette: handleDeletePalette,
      onRenamePalette: handleRenamePalette,
      onSavePalette: handleSavePalette,
      onFontChange: setFontOverride,
      onPaletteChange: handlePaletteChange,
      onTemplateChange: handleTemplateChange,
      onToggleResumeDark: () => setIsResumeDark((prev) => !prev),
      paletteId,
      palettes: [...customPalettes, ...THEME_PALETTES],
      suggestedPaletteIds: template.palettes,
      templateId,
      templates: TEMPLATE_OPTIONS,
    },
    exportPanel: {
      availableLocales,
      onAddLocale: handleAddLocale,
      onDownloadData: () =>
        downloadJsonFile(
          // Older versions skip keys that start with "_", so the file still imports there.
          customPalettes.length > 0
            ? { ...resumeDataMap, _palettes: customPalettes }
            : resumeDataMap,
          "resume-data.json",
        ),
      onDownloadTemplate: () => downloadJsonFile(buildResumeTemplate(), "resume-template.json"),
      onResumeLocaleChange: setResumeLocale,
      onRemoveLocale: handleRemoveLocale,
      onReset: handleReset,
      onUploadData: (file: File | null) => void importJson(file),
      resumeLocale: activeResumeLocale,
      uploadError,
    },
    workspace: {
      activeTab: workspaceTab,
      isHiddenOnMobile: isPreviewVisible,
      onTabChange: handleSelectTab,
    },
    previewStage: { isFontLoading, isResumeDark, themeStyle: pdfThemeStyle },
    mobileNav: {
      activeTab: workspaceTab,
      isPreviewVisible,
      onSelectPreview: () => setIsPreviewVisible(true),
      onSelectTab: handleSelectTab,
    },
    startModal: {
      isOpen: isStartOpen,
      onImport: (file: File | null) => void handleStartImport(file),
      onStartBlank: handleStartBlank,
      onUseExample: handleUseExample,
      uploadError,
    },
  };
}
