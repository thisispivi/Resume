import { Languages, Moon, SlidersHorizontal, Sun } from "lucide-react";
import { useTranslation } from "react-i18next";
import Dropdown from "@/components/atoms/Dropdown";
import Flag from "@/components/atoms/Flag";
import Modal from "@/components/atoms/Modal";
import Toggle from "@/components/atoms/Toggle";
import AboutSection from "@/components/molecules/AboutSection";
import { SUPPORTED_LOCALES } from "@/i18n";

interface SettingsModalProps {
  appLocale: string;
  isDark: boolean;
  isOpen: boolean;
  onAppLocaleChange: (value: string) => void;
  onClose: () => void;
  onToggleDark: () => void;
}

/** App preferences (language, theme) beside the About section. */
function SettingsModal({
  appLocale,
  isDark,
  isOpen,
  onAppLocaleChange,
  onClose,
  onToggleDark,
}: SettingsModalProps) {
  const { t } = useTranslation();
  const ThemeIcon = isDark ? Moon : Sun;

  return (
    <Modal isOpen={isOpen} isWide onClose={onClose} title={t("settings.title")}>
      <div className="settings">
        <section className="settings__preferences">
          <h3 className="settings__heading">
            <SlidersHorizontal aria-hidden="true" className="icon" />
            {t("settings.preferences")}
          </h3>
          <div className="settings__row">
            <Languages aria-hidden="true" className="settings__icon icon" />
            <Dropdown
              label={t("appLanguageLabel")}
              onChange={onAppLocaleChange}
              options={SUPPORTED_LOCALES.map((locale) => ({
                value: locale,
                label: t(`localeNames.${locale}`),
                decoration: <Flag locale={locale} />,
              }))}
              value={appLocale}
            />
            <p className="settings__hint">{t("settings.languageHint")}</p>
          </div>
          <div className="settings__row">
            <ThemeIcon aria-hidden="true" className="settings__icon icon" />
            <Toggle isChecked={isDark} label={t("darkModeLabel")} onChange={onToggleDark} />
            <p className="settings__hint">{t("settings.themeHint")}</p>
          </div>
        </section>
        <AboutSection />
      </div>
    </Modal>
  );
}

export default SettingsModal;
