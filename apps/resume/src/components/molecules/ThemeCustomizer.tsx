import { Save, Trash2, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import Button from "@/components/atoms/Button";
import ColorInput from "@/components/atoms/ColorInput";
import TextInput from "@/components/atoms/TextInput";
import type { ThemeColors, ThemePalette } from "@/types";
import { RESUME_INK, WHITE, contrastRatio } from "@/utils/color";

interface ThemeCustomizerProps {
  activePalette: ThemePalette | null;
  colors: ThemeColors;
  visibleColors: (keyof ThemeColors)[];
  onChange: (colors: ThemeColors) => void;
  onDelete: () => void;
  onRename: (name: string) => void;
  onSave: (name: string) => void;
}

const COLOR_FIELDS = [
  ["primary", "primaryColorLabel"],
  ["secondary", "secondaryColorLabel"],
  ["accent", "accentColorLabel"],
  ["background", "backgroundColorLabel"],
  ["surface", "surfaceColorLabel"],
  ["text", "textColorLabel"],
] as const;

const MIN_CONTRAST = 4.5;
const MAX_NAME_LENGTH = 40;

/** Color inputs for the resume palette, with contrast warnings and saving as a named palette. */
function ThemeCustomizer({
  activePalette,
  colors,
  visibleColors,
  onChange,
  onDelete,
  onRename,
  onSave,
}: ThemeCustomizerProps) {
  const { t } = useTranslation();
  const [name, setName] = useState(activePalette?.name ?? "");

  // Pairs that carry text in the templates; secondary and accent text is adjusted automatically.
  const warnings = [
    {
      key: "contrastInkOnSurface",
      ratio: contrastRatio(RESUME_INK, colors.surface),
      field: "surface",
    },
    {
      key: "contrastInkOnBackground",
      ratio: contrastRatio(RESUME_INK, colors.background),
      field: "background",
    },
    {
      key: "contrastWhiteOnPrimary",
      ratio: contrastRatio(WHITE, colors.primary),
      field: "primary",
    },
  ] satisfies { key: string; ratio: number; field: keyof ThemeColors }[];
  const visibleWarnings = warnings.filter(
    ({ ratio, field }) => ratio < MIN_CONTRAST && visibleColors.includes(field),
  );

  const handleNameChange = (value: string) => {
    setName(value);
    if (activePalette && value.trim()) onRename(value.trim());
  };

  return (
    <div className="theme-customizer">
      <span className="theme-customizer__label">{t("customColorsLabel")}</span>
      {visibleColors.length > 0 ? (
        <div className="theme-customizer__grid">
          {COLOR_FIELDS.filter(([key]) => visibleColors.includes(key)).map(([key, labelKey]) => (
            <ColorInput
              help={t(`tips.colors.${key}`)}
              id={`color-${key}`}
              key={key}
              label={t(labelKey)}
              onChange={(value) => onChange({ ...colors, [key]: value })}
              value={colors[key]}
            />
          ))}
        </div>
      ) : (
        <p className="theme-customizer__hint">{t("noTemplateColors")}</p>
      )}

      <div aria-live="polite" className="theme-customizer__warnings">
        {visibleWarnings.length > 0 ? (
          <ul className="theme-customizer__warning-list">
            {visibleWarnings.map(({ key, ratio }) => (
              <li className="theme-customizer__warning" key={key}>
                <TriangleAlert aria-hidden="true" className="icon icon--sm" />
                {t("contrastWarning", { pair: t(key), ratio: ratio.toFixed(1) })}
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <div className="theme-customizer__save">
        <TextInput
          label={t("paletteNameLabel")}
          maxLength={MAX_NAME_LENGTH}
          onChange={(event) => handleNameChange(event.target.value)}
          placeholder={t("paletteNamePlaceholder")}
          value={name}
        />
        {activePalette ? (
          <Button onClick={onDelete} size="sm" variant="ghost">
            <Trash2 aria-hidden="true" className="icon icon--sm" />
            {t("deletePaletteLabel")}
          </Button>
        ) : (
          <Button disabled={!name.trim()} onClick={() => onSave(name)} size="sm">
            <Save aria-hidden="true" className="icon icon--sm" />
            {t("savePaletteLabel")}
          </Button>
        )}
      </div>
      <p className="theme-customizer__hint">
        {activePalette ? t("paletteEditingHint") : t("paletteSaveHint")}
      </p>
    </div>
  );
}

export default ThemeCustomizer;
