import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import Dropdown from "@/components/atoms/Dropdown";
import Flag from "@/components/atoms/Flag";

interface LocalePickerProps {
  label?: string;
  locales: readonly string[];
  onChange: (value: string) => void;
  value: string;
}

/** Dropdown for choosing a resume locale. */
function LocalePicker({ label, locales, onChange, value }: LocalePickerProps) {
  const { t } = useTranslation();

  const options = useMemo(
    () =>
      locales.map((locale) => ({
        value: locale,
        label: t(`localeNames.${locale}`, { defaultValue: locale }),
        decoration: <Flag locale={locale} />,
      })),
    [locales, t],
  );

  return (
    <Dropdown
      label={label ?? t("localeLabel")}
      onChange={onChange}
      options={options}
      value={value}
    />
  );
}

export default LocalePicker;
