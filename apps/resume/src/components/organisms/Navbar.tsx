import { useTranslation } from "react-i18next";
import Dropdown from "@/components/atoms/Dropdown";
import Spinner from "@/components/atoms/Spinner";
import { SUPPORTED_LOCALES } from "@/i18n";
import Logo from "@/assets/icons/logo.svg?react";
import LanguageIcon from "@/assets/icons/language.svg?react";
import MoonIcon from "@/assets/icons/moon.svg?react";
import SunIcon from "@/assets/icons/sun.svg?react";

interface NavbarProps {
  appLocale: string;
  onAppLocaleChange: (value: string) => void;
  isDark: boolean;
  onToggleDark: () => void;
  onDownloadPdf: () => void;
  isDownloading: boolean;
}

const APP_VERSION = __APP_VERSION__;
const REPOSITORY_URL = "https://github.com/thisispivi/Resume";
const AUTHOR_URL = "https://linktree.pivi.dev/";

const FLAG_MAP: Record<string, string> = {
  "en-US": "🇺🇸",
  "it-IT": "🇮🇹",
};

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
          icon={<LanguageIcon aria-hidden="true" height={20} width={20} />}
          label={t("appLanguageLabel")}
          onChange={onAppLocaleChange}
          options={SUPPORTED_LOCALES.map((locale) => ({
            value: locale,
            label: t(`localeNames.${locale}`),
            decoration: FLAG_MAP[locale],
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
            <SunIcon aria-hidden="true" height={20} width={20} />
          ) : (
            <MoonIcon aria-hidden="true" height={20} width={20} />
          )}
        </button>

        <button
          className="navbar__download"
          disabled={isDownloading}
          onClick={onDownloadPdf}
          type="button"
        >
          {isDownloading ? <Spinner size={16} /> : null}
          <span>{isDownloading ? t("generatingLabel") : t("downloadLabel")}</span>
        </button>
      </nav>
    </header>
  );
}

export default Navbar;
