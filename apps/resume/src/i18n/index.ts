import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import enUS from "./locales/en-US.json";
import itIT from "./locales/it-IT.json";

/** Default UI locale used when no preference is stored. */
export const DEFAULT_LOCALE = "en-US";
/** List of locale codes the app ships translations for. */
export const SUPPORTED_LOCALES = ["en-US", "it-IT"] as const;

const STORAGE_KEY = "resume-app-language";

function readLanguage() {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return SUPPORTED_LOCALES.find((locale) => locale === stored) ?? DEFAULT_LOCALE;
  } catch {
    return DEFAULT_LOCALE;
  }
}

i18n.on("languageChanged", (language) => {
  document.documentElement.lang = language;
  try {
    window.localStorage.setItem(STORAGE_KEY, language);
  } catch {
    // The preference still applies for this session when storage is unavailable.
  }
});

/** Initialized i18next instance configured with react-i18next and bundled translations. */
void i18n.use(initReactI18next).init({
  resources: {
    "en-US": { translation: enUS },
    "it-IT": { translation: itIT },
  },
  lng: readLanguage(),
  fallbackLng: DEFAULT_LOCALE,
  interpolation: {
    escapeValue: false,
  },
});
