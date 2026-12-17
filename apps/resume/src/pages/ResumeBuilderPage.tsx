import { useTranslation } from "react-i18next";
import { Toaster } from "sonner";
import Button from "@/components/atoms/Button";
import ContentPanel from "@/components/organisms/ContentPanel";
import DesignPanel from "@/components/organisms/DesignPanel";
import GuideProgress from "@/components/organisms/GuideProgress";
import ExportPanel from "@/components/organisms/ExportPanel";
import MobileNav from "@/components/organisms/MobileNav";
import Navbar from "@/components/organisms/Navbar";
import PreviewStage from "@/components/organisms/PreviewStage";
import PreviewErrorBoundary from "@/components/organisms/PreviewErrorBoundary";
import ResumePreview from "@/components/organisms/ResumePreview";
import SettingsModal from "@/components/organisms/SettingsModal";
import WorkspaceResizer from "@/components/organisms/WorkspaceResizer";
import Workspace from "@/components/organisms/Workspace";
import TooltipLayer from "@/components/molecules/TooltipLayer";
import StartModal from "@/components/molecules/StartModal";
import { useResumeBuilder } from "@/context/useResumeBuilder";
import { useWorkspaceWidth } from "@/context/useWorkspaceWidth";

function ResumeBuilderPage() {
  const { t } = useTranslation();
  const builder = useResumeBuilder();
  const workspaceWidth = useWorkspaceWidth();
  const {
    activeResumeLocale,
    hasConflict,
    hasPdfExportError,
    hasStorageError,
    isPreviewVisible,
    resumeData,
    sectionIcons,
    templateId,
  } = builder;

  return (
    <div className="app">
      <Navbar {...builder.navbar} />
      <SettingsModal {...builder.settings} />
      <Toaster
        containerAriaLabel={t("toast.region")}
        mobileOffset={{ top: "4.5rem" }}
        offset={{ top: "4.5rem" }}
        position="top-center"
        theme={builder.settings.isDark ? "dark" : "light"}
      />

      <div className={hasPdfExportError ? "app__export-error" : undefined}>
        <div className="panel-error" role="alert">
          {hasPdfExportError ? t("pdfExportError") : null}
        </div>
        {hasPdfExportError ? (
          <Button onClick={builder.dismissPdfExportError} size="sm" variant="ghost">
            {t("dismissLabel")}
          </Button>
        ) : null}
      </div>

      <div
        className={hasStorageError ? "app__storage-warning panel-error" : undefined}
        role="alert"
      >
        {hasStorageError ? t("resumeStorageError") : null}
      </div>

      {hasConflict ? (
        <div className="app__tab-conflict" role="alert">
          <p>{t("tabConflict.message")}</p>
          <Button onClick={() => window.location.reload()} size="sm">
            {t("tabConflict.useOther")}
          </Button>
          <Button onClick={builder.keepThisVersion} size="sm" variant="ghost">
            {t("tabConflict.keepThis")}
          </Button>
        </div>
      ) : null}

      <main
        className="app__body"
        style={{ "--workspace-width": `${String(workspaceWidth.width)}rem` } as React.CSSProperties}
      >
        <Workspace
          {...builder.workspace}
          panels={{
            content: resumeData ? (
              <ContentPanel
                data={resumeData}
                isGuideVisible={builder.isGuideVisible}
                onChange={builder.onResumeChange}
              />
            ) : null,
            design: <DesignPanel {...builder.designPanel} />,
            export: <ExportPanel {...builder.exportPanel} />,
          }}
        />

        <WorkspaceResizer onChange={workspaceWidth.setWidth} width={workspaceWidth.width} />

        <section
          aria-label={t("workspace.preview")}
          className={`app__preview${isPreviewVisible ? " app__preview--mobile-visible" : ""}`}
        >
          {resumeData ? (
            <PreviewStage {...builder.previewStage}>
              <PreviewErrorBoundary
                fallback={
                  <p className="preview-empty" role="status">
                    {t("preview.renderError")}
                  </p>
                }
                key={`${activeResumeLocale}:${templateId}`}
              >
                <ResumePreview
                  data={resumeData}
                  resumeLocale={activeResumeLocale}
                  sectionIcons={sectionIcons}
                  templateId={templateId}
                />
              </PreviewErrorBoundary>
            </PreviewStage>
          ) : (
            <div className="preview-empty">{t("preview.empty")}</div>
          )}
        </section>
      </main>

      {builder.isGuideVisible ? <GuideProgress {...builder.guide} /> : null}

      <MobileNav {...builder.mobileNav} />

      <StartModal {...builder.startModal} />
      <TooltipLayer />
    </div>
  );
}

export default ResumeBuilderPage;
