import { Download, ListChecks, Settings } from "lucide-react";
import { useTranslation } from "react-i18next";
import Spinner from "@/components/atoms/Spinner";
import Logo from "@/assets/icons/logo.svg?react";

interface NavbarProps {
  onDownloadPdf: () => void;
  onOpenSettings: () => void;
  /** Set only after the progress guide was closed, to bring it back. */
  onShowGuide: (() => void) | null;
  isDownloading: boolean;
}

/** Top bar with branding, the settings entry point, and the primary export action. */
function Navbar({ isDownloading, onDownloadPdf, onOpenSettings, onShowGuide }: NavbarProps) {
  const { t } = useTranslation();
  return (
    <header className="navbar">
      <div className="navbar__brand">
        <Logo className="navbar__logo" height={32} width={32} />
        <span className="navbar__name">{t("appTitle")}</span>
      </div>

      <div className="navbar__spacer" />

      <nav className="navbar__actions">
        {onShowGuide ? (
          <button
            aria-label={t("guide.show")}
            className="navbar__icon-btn"
            data-tooltip={t("tips.showGuide")}
            onClick={onShowGuide}
            type="button"
          >
            <ListChecks aria-hidden="true" className="icon icon--lg" />
          </button>
        ) : null}
        <button
          aria-label={t("settings.title")}
          className="navbar__icon-btn"
          data-tooltip={t("tips.settings")}
          onClick={onOpenSettings}
          type="button"
        >
          <Settings aria-hidden="true" className="icon icon--lg" />
        </button>

        <button
          aria-label={t("downloadLabel")}
          className="navbar__download"
          data-tooltip={t("tips.download")}
          disabled={isDownloading}
          onClick={onDownloadPdf}
          type="button"
        >
          {isDownloading ? (
            <Spinner size={16} />
          ) : (
            <Download aria-hidden="true" className="icon icon--sm" />
          )}
          <span className="navbar__download-label">
            {isDownloading ? t("generatingLabel") : t("downloadLabel")}
          </span>
          <span className="navbar__download-short">{t("downloadShortLabel")}</span>
        </button>
      </nav>
    </header>
  );
}

export default Navbar;
