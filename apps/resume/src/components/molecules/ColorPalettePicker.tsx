import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import Swatch from "@/components/atoms/Swatch";
import { SAVED_PALETTE_GROUP } from "@/data/palettes";
import type { ThemePalette } from "@/types";

interface ColorPalettePickerProps {
  label: string;
  palettes: ThemePalette[];
  selectedId: string;
  /** Palettes the current template was designed with; listed first. */
  suggestedIds: string[];
  onSelect: (palette: ThemePalette) => void;
}

/** Grid of color swatches, grouped by style, allowing the user to pick a theme palette. */
function ColorPalettePicker({
  label,
  onSelect,
  palettes,
  selectedId,
  suggestedIds,
}: ColorPalettePickerProps) {
  const { t } = useTranslation();

  const { classicPalettes, boldPalettes, customPalettes, selectedPalette, suggestedPalettes } =
    useMemo(() => {
      // Suggested palettes move to the top instead of appearing twice.
      const others = palettes.filter((palette) => !suggestedIds.includes(palette.id));
      return {
        suggestedPalettes: suggestedIds.flatMap(
          (id) => palettes.find((palette) => palette.id === id) ?? [],
        ),
        customPalettes: others.filter((palette) => palette.group === SAVED_PALETTE_GROUP),
        classicPalettes: others.filter((palette) => palette.group === undefined),
        boldPalettes: others.filter((palette) => palette.group === "bold"),
        selectedPalette: palettes.find((palette) => palette.id === selectedId),
      };
    }, [palettes, selectedId, suggestedIds]);

  const renderGroup = (groupLabel: string, groupPalettes: ThemePalette[]) => (
    <div className="palette-picker__group">
      <span className="palette-picker__group-label">{groupLabel}</span>
      <div className="palette-picker__swatches">
        {groupPalettes.map((palette) => (
          <Swatch
            colors={[palette.colors.primary, palette.colors.secondary, palette.colors.accent]}
            isActive={selectedId === palette.id}
            key={palette.id}
            label={palette.name}
            onClick={() => onSelect(palette)}
          />
        ))}
      </div>
    </div>
  );

  return (
    <div className="palette-picker">
      <div className="palette-picker__header">
        <span className="palette-picker__label">{label}</span>
        {selectedPalette ? (
          <span className="palette-picker__selected">{selectedPalette.name}</span>
        ) : null}
      </div>
      {suggestedPalettes.length > 0
        ? renderGroup(t("paletteGroupSuggested"), suggestedPalettes)
        : null}
      {customPalettes.length > 0 ? renderGroup(t("paletteGroupCustom"), customPalettes) : null}
      {renderGroup(t("paletteGroupClassic"), classicPalettes)}
      {renderGroup(t("paletteGroupBold"), boldPalettes)}
    </div>
  );
}

export default ColorPalettePicker;
