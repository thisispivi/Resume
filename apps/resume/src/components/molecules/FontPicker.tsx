import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import Dropdown from "@/components/atoms/Dropdown";
import { GOOGLE_FONTS, loadGoogleFont, type GoogleFont } from "@/data/fonts";

interface FontPickerProps {
  value: string;
  onChange: (font: GoogleFont) => void;
}

/** Dropdown for selecting a Google Font, auto-loading the chosen font stylesheet. */
function FontPicker({ value, onChange }: FontPickerProps) {
  const { t } = useTranslation();

  const options = useMemo(
    () =>
      GOOGLE_FONTS.map((f) => ({
        value: f.family,
        label: f.family,
      })),
    [],
  );

  useEffect(() => {
    const font = GOOGLE_FONTS.find((f) => f.family === value);
    if (font) void loadGoogleFont(font);
  }, [value]);

  const handleChange = (family: string) => {
    const font = GOOGLE_FONTS.find((f) => f.family === family);
    if (font) {
      void loadGoogleFont(font);
      onChange(font);
    }
  };

  return (
    <Dropdown label={t("fontLabel")} onChange={handleChange} options={options} value={value} />
  );
}

export default FontPicker;
