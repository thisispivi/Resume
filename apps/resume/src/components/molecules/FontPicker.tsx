import { useTranslation } from "react-i18next";
import Dropdown from "@/components/atoms/Dropdown";
import type { ResumeFont } from "@/data/fonts";
import { matchesSearch } from "@/utils/search";

interface FontPickerProps {
  fonts: ResumeFont[];
  search: string;
  /** The overriding family, or null to keep the template's own pairing. */
  value: string | null;
  onChange: (family: string | null) => void;
}

/** Keeps the template's font pairing or overrides it with one family for every role. */
function FontPicker({ fonts, search, value, onChange }: FontPickerProps) {
  const { t } = useTranslation();

  return (
    <Dropdown
      label={t("fontLabel")}
      onChange={(family) => onChange(family || null)}
      options={[
        ...(matchesSearch(t("templateFontsLabel"), search)
          ? [{ value: "", label: t("templateFontsLabel") }]
          : []),
        ...fonts.map((font) => ({ value: font.family, label: font.family })),
      ]}
      selectedLabel={value ?? t("templateFontsLabel")}
      value={value ?? ""}
    />
  );
}

export default FontPicker;
