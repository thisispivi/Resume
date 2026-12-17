import SectionRail from "@/components/molecules/SectionRail";
import { useIsCompact } from "@/context/useIsCompact";
import { useSectionSpy } from "@/context/useSectionSpy";
import {
  Download,
  FilePlus2,
  ChevronRight,
  FileJson,
  Languages,
  RotateCcw,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import Button from "@/components/atoms/Button";
import CollapsibleSection from "@/components/atoms/CollapsibleSection";
import Dropdown from "@/components/atoms/Dropdown";
import Flag from "@/components/atoms/Flag";
import ConfirmModal from "@/components/molecules/ConfirmModal";
import FileUploader from "@/components/molecules/FileUploader";
import LocalePicker from "@/components/molecules/LocalePicker";
import { SUPPORTED_LOCALES } from "@/i18n";

interface ExportPanelProps {
  isGuideVisible: boolean;
  onDownloadPdf: () => void;
  availableLocales: string[];
  onAddLocale: (locale: string) => void;
  onDownloadData: () => void;
  onDownloadTemplate: () => void;
  onResumeLocaleChange: (value: string) => void;
  onRemoveLocale: (locale: string) => void;
  onReset: () => void;
  onSelectBackup: (file: File | null) => void;
  onConfirmBackup: () => void;
  pendingBackup: File | null;
  resumeLocale: string;
  uploadError: string | null;
}

/**
 * Export tab of the workspace: resume language variants, JSON import/export,
 * and the destructive reset action.
 */
function ExportPanel({
  availableLocales,
  onAddLocale,
  onDownloadData,
  onDownloadPdf,
  onDownloadTemplate,
  onResumeLocaleChange,
  onRemoveLocale,
  onReset,
  onSelectBackup,
  onConfirmBackup,
  pendingBackup,
  resumeLocale,
  uploadError,
  isGuideVisible,
}: ExportPanelProps) {
  const { t } = useTranslation();
  const panelRef = useRef<HTMLDivElement>(null);
  const isCompact = useIsCompact();
  const { activeId, selectSection } = useSectionSpy(panelRef, "export-language", isCompact);
  const [confirmation, setConfirmation] = useState<{
    action: "reset" | "removeLocale";
    isOpen: boolean;
  } | null>(null);

  const addableLocales = SUPPORTED_LOCALES.filter((locale) => !availableLocales.includes(locale));

  return (
    <div className="export-panel" ref={panelRef}>
      <SectionRail
        activeId={activeId}
        items={[
          {
            id: "export-language",
            label: t("resumeLanguageLabel"),
            icon: Languages,
            help: t("tips.export.language"),
          },
          {
            id: "export-backup",
            label: t("dataLabel"),
            icon: FileJson,
            help: t("tips.export.backup"),
          },
          {
            id: "export-reset",
            label: t("dangerZoneLabel"),
            icon: TriangleAlert,
            help: t("tips.export.reset"),
          },
        ]}
        onSelect={selectSection}
      />
      {isGuideVisible ? (
        <div>
          <p className="panel-hint">{t("guide.steps.download.action")}</p>
          <Button onClick={onDownloadPdf} size="sm">
            <Download aria-hidden="true" className="icon icon--sm" />
            {t("guide.steps.download.button")}
          </Button>
        </div>
      ) : null}
      <CollapsibleSection
        help={t("tips.export.language")}
        icon={Languages}
        id="export-language"
        isCurrent={activeId === "export-language"}
        isOpenByDefault
        title={t("resumeLanguageLabel")}
      >
        <p className="panel-hint">{t("localesHint")}</p>
        <LocalePicker
          label={t("resumeLanguageLabel")}
          locales={availableLocales}
          onChange={onResumeLocaleChange}
          value={resumeLocale}
        />

        {addableLocales.length > 0 ? (
          <Dropdown
            label={t("addLocaleLabel")}
            onChange={onAddLocale}
            options={[
              { value: "", label: t("addLocalePlaceholder") },
              ...addableLocales.map((locale) => ({
                value: locale,
                label: t(`localeNames.${locale}`, { defaultValue: locale }),
                decoration: <Flag locale={locale} />,
              })),
            ]}
            value=""
          />
        ) : null}

        {availableLocales.length > 1 ? (
          <Button
            onClick={() => setConfirmation({ action: "removeLocale", isOpen: true })}
            size="sm"
            variant="ghost"
          >
            <Trash2 aria-hidden="true" className="icon icon--sm" />
            {t("removeLocaleLabel")}
          </Button>
        ) : null}
      </CollapsibleSection>

      <CollapsibleSection
        help={t("tips.export.backup")}
        icon={FileJson}
        id="export-backup"
        isCurrent={activeId === "export-backup"}
        title={t("dataLabel")}
      >
        <div className="export-panel__actions">
          <FileUploader
            hint={t("backupOpenHint")}
            label={t("uploadLabel")}
            onFileSelect={onSelectBackup}
          />
          {[
            {
              icon: Download,
              title: t("downloadDataLabel"),
              hint: t("backupSaveHint"),
              onClick: onDownloadData,
            },
            {
              icon: FilePlus2,
              title: t("downloadTemplateLabel"),
              hint: t("backupBlankHint"),
              onClick: onDownloadTemplate,
            },
          ].map((action) => (
            <button
              className="backup-row btn"
              key={action.title}
              onClick={action.onClick}
              type="button"
            >
              <span aria-hidden="true" className="backup-row__icon">
                <action.icon className="icon" />
              </span>
              <span className="backup-row__text">
                <span className="backup-row__title">{action.title}</span>
                <span className="backup-row__hint">{action.hint}</span>
              </span>
              <ChevronRight aria-hidden="true" className="backup-row__chevron icon icon--sm" />
            </button>
          ))}
        </div>
        <div className="panel-error" role="alert">
          {uploadError}
        </div>
      </CollapsibleSection>

      <CollapsibleSection
        help={t("tips.export.reset")}
        icon={TriangleAlert}
        id="export-reset"
        isCurrent={activeId === "export-reset"}
        title={t("dangerZoneLabel")}
      >
        <p className="panel-hint">{t("resetHint")}</p>
        <Button onClick={() => setConfirmation({ action: "reset", isOpen: true })} variant="ghost">
          <RotateCcw aria-hidden="true" className="icon icon--sm" />
          {t("resetLabel")}
        </Button>
      </CollapsibleSection>

      {confirmation ? (
        <ConfirmModal
          actionLabel={t(confirmation.action === "reset" ? "resetLabel" : "removeLocaleLabel")}
          isOpen={confirmation.isOpen}
          message={
            confirmation.action === "reset"
              ? t("confirmResetMessage")
              : t("confirmRemoveLocaleMessage", {
                  language: t(`localeNames.${resumeLocale}`, { defaultValue: resumeLocale }),
                })
          }
          onCancel={() => setConfirmation({ ...confirmation, isOpen: false })}
          onConfirm={() => {
            setConfirmation({ ...confirmation, isOpen: false });
            if (confirmation.action === "reset") onReset();
            else onRemoveLocale(resumeLocale);
          }}
        />
      ) : null}
      <ConfirmModal
        actionLabel={t("backupConfirmAction")}
        isOpen={pendingBackup !== null}
        message={t("backupConfirmMessage", { name: pendingBackup?.name ?? "" })}
        onCancel={() => onSelectBackup(null)}
        onConfirm={onConfirmBackup}
      />
    </div>
  );
}

export default ExportPanel;
