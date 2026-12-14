import { Download, Languages, Moon, Settings, Sun } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import Dropdown from "@/components/atoms/Dropdown";
import Flag from "@/components/atoms/Flag";
import Spinner from "@/components/atoms/Spinner";
import SettingsModal from "@/components/organisms/SettingsModal";
import { AUTHOR_URL, REPOSITORY_URL } from "@/data/about";
import { SUPPORTED_LOCALES } from "@/i18n";
import Logo from "@/assets/icons/logo.svg?react";

interface NavbarProps {
  appLocale: string;
  onAppLocaleChange: (value: string) => void;
  isDark: boolean;
  onToggleDark: () => void;
  onDownloadPdf: () => void;
  isDownloading: boolean;
}

const APP_VERSION = __APP_VERSION__;

/** Top bar with branding, app language, dark mode, and the primary export action. */
function Navbar({
  appLocale,
  isDark,
  isDownloading,
  onAppLocaleChange,
  onDownloadPdf,
  onToggleDark,
}: NavbarProps) {
  const { t } = useTranslation();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  return (
    <header className="navbar">
      <div className="navbar__brand">
        <Logo className="navbar__logo" height={32} width={32} />
        <span className="navbar__name">{t("appTitle")}</span>
        <span className="navbar__meta">
          <a
            href={`${REPOSITORY_URL}/releases/tag/v${APP_VERSION}`}
            rel="noopener noreferrer"
            target="_blank"
          >
            v{APP_VERSION}
          </a>
          <a
            className="navbar__meta-link"
            href={REPOSITORY_URL}
            rel="noopener noreferrer"
            target="_blank"
          >
            GitHub
          </a>
          <a
            className="navbar__meta-link"
            href={AUTHOR_URL}
            rel="noopener noreferrer"
            target="_blank"
          >
            {t("author")}
          </a>
        </span>
      </div>

      <div className="navbar__spacer" />

      <nav className="navbar__actions">
        <Dropdown
          icon={<Languages aria-hidden="true" className="icon icon--lg" />}
          label={t("appLanguageLabel")}
          onChange={onAppLocaleChange}
          options={SUPPORTED_LOCALES.map((locale) => ({
            value: locale,
            label: t(`localeNames.${locale}`),
            decoration: <Flag locale={locale} />,
          }))}
          value={appLocale}
        />

        <button
          aria-label={t("darkModeLabel")}
          className="navbar__icon-btn"
          onClick={onToggleDark}
          title={t("darkModeLabel")}
          type="button"
        >
          {isDark ? (
            <Sun aria-hidden="true" className="icon icon--lg" />
          ) : (
            <Moon aria-hidden="true" className="icon icon--lg" />
          )}
        </button>

        <button
          aria-label={t("settings.title")}
          className="navbar__icon-btn"
          onClick={() => setIsSettingsOpen(true)}
          title={t("settings.title")}
          type="button"
        >
          <Settings aria-hidden="true" className="icon icon--lg" />
        </button>

        <button
          className="navbar__download"
          disabled={isDownloading}
          onClick={onDownloadPdf}
          type="button"
        >
          {isDownloading ? (
            <Spinner size={16} />
          ) : (
            <Download aria-hidden="true" className="icon icon--sm" />
          )}
          <span>{isDownloading ? t("generatingLabel") : t("downloadLabel")}</span>
        </button>
      </nav>

      <SettingsModal
        appLocale={appLocale}
        isDark={isDark}
        isOpen={isSettingsOpen}
        onAppLocaleChange={onAppLocaleChange}
        onClose={() => setIsSettingsOpen(false)}
        onToggleDark={onToggleDark}
      />
    </header>
  );
}

export default Navbar;
