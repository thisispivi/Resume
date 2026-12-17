import { addTransitionType, startTransition, useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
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
import { buildBlankFile } from "@/data/blankFile";
import { buildPdfFileName, downloadJsonFile } from "@/utils/resume";

/** Combines the builder's state hooks and hands each panel the props it needs. */
export function useResumeBuilder() {
  const { i18n, t } = useTranslation();
  const [initialState] = useState(readPersistedState);
  const [isGuideDismissed, setIsGuideDismissed] = useState(initialState.isGuideDismissed ?? false);
  const style = useResumeStyle(initialState);
  const documents = useResumeDocuments(initialState, style.mergeImportedPalettes);
  const { hasConflict, hasStorageError, keepThisVersion, setHasStorageError } = usePersistence(
    {
      resumeDataMap: documents.resumeDataMap,
      resumeLocale: documents.activeResumeLocale,
      templateId: style.templateId,
      paletteId: style.paletteId,
      colors: style.colors,
      customPalettes: style.customPalettes,
      isResumeDark: style.isResumeDark,
      fontOverride: style.fontOverride,
      sectionIcons: style.sectionIcons,
      isGuideDismissed,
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

  const guideProgress = { hasVisitedDesign, hasDownloaded };
  const doneIds = resumeData
    ? GUIDE_STEPS.filter((step) => step.isDone(resumeData, guideProgress)).map((step) => step.id)
    : [];

  const handleEditSection = (id: string) => {
    handleSelectTab("content");
    window.location.hash = id;
  };

  const handleGoToStep = (id: GuideStepId) => {
    const tab: WorkspaceTab = id === "style" ? "design" : id === "download" ? "export" : "content";
    handleSelectTab(tab);
    // ContentPanel listens for this hash to open and scroll to the section.
    if (tab === "content") window.location.hash = `section-${id}`;
  };

  return {
    activeResumeLocale: documents.activeResumeLocale,
    dismissPdfExportError: () => setHasPdfExportError(false),
    hasConflict,
    hasPdfExportError,
    hasStorageError,
    keepThisVersion,
    isPreviewVisible,
    resumeData,
    onResumeChange: documents.handleResumeChange,
    templateId: style.templateId,
    sectionIcons: style.sectionIcons,
    navbar: {
      isDownloading,
      onDownloadPdf: () => void handleDownloadPdf(),
      onOpenSettings: () => setIsSettingsOpen(true),
      onShowGuide: isGuideDismissed ? () => setIsGuideDismissed(false) : null,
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
      isGuideVisible: !isGuideDismissed,
      colors: style.colors,
      search: designSearch,
      onSearchChange: setDesignSearch,
      fontOverride: style.fontOverride,
      isResumeDark: style.isResumeDark,
      activeCustomPalette: style.activeCustomPalette,
      onColorsChange: style.handleColorsChange,
      onDeletePalette: () => {
        style.handleDeletePalette();
        toast.success(t("toast.paletteDeleted"));
      },
      onRenamePalette: style.handleRenamePalette,
      onSavePalette: (name: string) => {
        style.handleSavePalette(name);
        toast.success(t("toast.paletteSaved"));
      },
      onFontChange: style.setFontOverride,
      onPaletteChange: style.handlePaletteChange,
      onTemplateChange: style.handleTemplateChange,
      onToggleResumeDark: style.toggleResumeDark,
      hasSectionIcons: style.sectionIcons ?? style.template.hasSectionIcons ?? false,
      onSectionIconsChange: style.setSectionIcons,
      paletteId: style.paletteId,
      palettes: [...style.customPalettes, ...THEME_PALETTES],
      suggestedPaletteIds: style.template.palettes,
      templateId: style.templateId,
      templates: TEMPLATE_OPTIONS,
    },
    exportPanel: {
      isGuideVisible: !isGuideDismissed,
      onDownloadPdf: () => void handleDownloadPdf(),
      availableLocales: documents.availableLocales,
      onAddLocale: (locale: string) => {
        documents.handleAddLocale(locale);
        toast.success(t("toast.languageAdded"));
      },
      onDownloadData: () => {
        downloadJsonFile(
          // Older versions skip keys that start with "_", so the file still imports there.
          style.customPalettes.length > 0
            ? { ...documents.resumeDataMap, _palettes: style.customPalettes }
            : documents.resumeDataMap,
          "resume-data.json",
        );
        toast.success(t("toast.backupSaved"));
      },
      onDownloadTemplate: () => downloadJsonFile(buildBlankFile(), "resume-template.json"),
      onResumeLocaleChange: documents.setResumeLocale,
      onRemoveLocale: (locale: string) => {
        documents.handleRemoveLocale(locale);
        toast.success(t("toast.languageRemoved"));
      },
      onReset: () => {
        setHasStorageError(!clearPersistedState());
        setIsGuideDismissed(false);
        documents.handleReset();
      },
      pendingBackup,
      // Only a file that can be opened asks to replace the current resume.
      onSelectBackup: (file: File | null) => {
        if (!file) return setPendingBackup(null);
        void documents.readBackup(file).then((backup) => setPendingBackup(backup ? file : null));
      },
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
    guide: {
      doneIds,
      onDismiss: () => setIsGuideDismissed(true),
      onGoToStep: handleGoToStep,
    },
    isGuideVisible: !isGuideDismissed,
    previewStage: {
      onEditSection: handleEditSection,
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
