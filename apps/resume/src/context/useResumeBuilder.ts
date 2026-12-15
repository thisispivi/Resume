import { addTransitionType, startTransition, useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import type { WorkspaceTab } from "@/data/workspaceTabs";
import { GUIDE_STEPS } from "@/data/guideSteps";
import type { GuideStepId } from "@/data/guideSteps";
import { THEME_PALETTES } from "@/data/palettes";
import { RESUME_PREVIEW_ID } from "@/data/resumePage";
import { TEMPLATE_OPTIONS } from "@/data/templates";
import { clearPersistedState, readPersistedState } from "@/context/resumeBuilderStorage";
import { usePersistence } from "@/context/usePersistence";
import { useResumeDocuments } from "@/context/useResumeDocuments";
import { useResumeStyle } from "@/context/useResumeStyle";
import { useTheme } from "@/context/useTheme";
import { printResume } from "@/utils/print";
import { buildPdfFileName, buildResumeTemplate, downloadJsonFile } from "@/utils/resume";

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

/** Combines the builder's state hooks and hands each panel the props it needs. */
export function useResumeBuilder() {
  const { i18n } = useTranslation();
  const [initialState] = useState(readPersistedState);
  const style = useResumeStyle(initialState);
  const documents = useResumeDocuments(initialState, style.mergeImportedPalettes);
  const { hasStorageError, setHasStorageError } = usePersistence(
    {
      resumeDataMap: documents.resumeDataMap,
      resumeLocale: documents.activeResumeLocale,
      templateId: style.templateId,
      paletteId: style.paletteId,
      colors: style.colors,
      customPalettes: style.customPalettes,
      isResumeDark: style.isResumeDark,
      fontOverride: style.fontOverride,
    },
    documents.isStartOpen,
  );

  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>("content");
  const [pendingBackup, setPendingBackup] = useState<File | null>(null);
  const [designSearch, setDesignSearch] = useState("");
  const [hasVisitedDesign, setHasVisitedDesign] = useState(false);
  const [hasDownloaded, setHasDownloaded] = useState(false);
  const [isPreviewVisible, setIsPreviewVisible] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [hasPdfExportError, setHasPdfExportError] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const { isDark, toggleDark } = useTheme();
  const { resumeData } = documents;

  const handleDownloadPdf = useCallback(async () => {
    setHasPdfExportError(false);
    setIsDownloading(true);
    try {
      await printResume({
        elementId: RESUME_PREVIEW_ID,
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
    activeResumeLocale: documents.activeResumeLocale,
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
    onResumeChange: documents.handleResumeChange,
    templateId: style.templateId,
    navbar: {
      isDownloading,
      onDownloadPdf: () => void handleDownloadPdf(),
      onOpenSettings: () => setIsSettingsOpen(true),
    },
    settings: {
      appLocale: i18n.language,
      isDark,
      isOpen: isSettingsOpen,
      onAppLocaleChange: (locale: string) => void i18n.changeLanguage(locale),
      onClose: () => setIsSettingsOpen(false),
      onToggleDark: toggleDark,
    },
    designPanel: {
      colors: style.colors,
      search: designSearch,
      onSearchChange: setDesignSearch,
      fontOverride: style.fontOverride,
      isResumeDark: style.isResumeDark,
      activeCustomPalette: style.activeCustomPalette,
      onColorsChange: style.handleColorsChange,
      onDeletePalette: style.handleDeletePalette,
      onRenamePalette: style.handleRenamePalette,
      onSavePalette: style.handleSavePalette,
      onFontChange: style.setFontOverride,
      onPaletteChange: style.handlePaletteChange,
      onTemplateChange: style.handleTemplateChange,
      onToggleResumeDark: style.toggleResumeDark,
      paletteId: style.paletteId,
      palettes: [...style.customPalettes, ...THEME_PALETTES],
      suggestedPaletteIds: style.template.palettes,
      templateId: style.templateId,
      templates: TEMPLATE_OPTIONS,
    },
    exportPanel: {
      availableLocales: documents.availableLocales,
      onAddLocale: documents.handleAddLocale,
      onDownloadData: () =>
        downloadJsonFile(
          // Older versions skip keys that start with "_", so the file still imports there.
          style.customPalettes.length > 0
            ? { ...documents.resumeDataMap, _palettes: style.customPalettes }
            : documents.resumeDataMap,
          "resume-data.json",
        ),
      onDownloadTemplate: () => downloadJsonFile(buildResumeTemplate(), "resume-template.json"),
      onResumeLocaleChange: documents.setResumeLocale,
      onRemoveLocale: documents.handleRemoveLocale,
      onReset: () => {
        setHasStorageError(!clearPersistedState());
        documents.handleReset();
      },
      pendingBackup,
      onSelectBackup: setPendingBackup,
      onConfirmBackup: () => {
        if (pendingBackup) void documents.importJson(pendingBackup);
        setPendingBackup(null);
      },
      resumeLocale: documents.activeResumeLocale,
      uploadError: documents.uploadError,
    },
    workspace: {
      activeTab: workspaceTab,
      isHiddenOnMobile: isPreviewVisible,
      onTabChange: handleSelectTab,
    },
    previewStage: {
      isFontLoading: style.isFontLoading,
      isResumeDark: style.isResumeDark,
      themeStyle: style.themeStyle,
    },
    mobileNav: {
      activeTab: workspaceTab,
      isPreviewVisible,
      onSelectPreview: () => setIsPreviewVisible(true),
      onSelectTab: handleSelectTab,
    },
    startModal: {
      isOpen: documents.isStartOpen,
      onImport: (file: File | null) => void documents.handleStartImport(file),
      onStartBlank: () => {
        documents.handleStartBlank();
        setWorkspaceTab("content");
      },
      onUseExample: documents.handleUseExample,
      uploadError: documents.uploadError,
    },
  };
}
