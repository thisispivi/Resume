import { LayoutTemplate, Palette, Pipette, SlidersHorizontal, Type } from "lucide-react";
import type { CSSProperties } from "react";
import { useTranslation } from "react-i18next";
import CollapsibleSection from "@/components/atoms/CollapsibleSection";
import Toggle from "@/components/atoms/Toggle";
import ColorPalettePicker from "@/components/molecules/ColorPalettePicker";
import FontPicker from "@/components/molecules/FontPicker";
import TemplateGallery from "@/components/molecules/TemplateGallery";
import ThemeCustomizer from "@/components/molecules/ThemeCustomizer";
import type { GoogleFont } from "@/data/fonts";
import type { TemplateId, TemplateOption, ThemeColors, ThemePalette } from "@/types";

interface DesignPanelProps {
  colors: ThemeColors;
  fontFamily: string;
  isResumeDark: boolean;
  onColorsChange: (colors: ThemeColors) => void;
  onFontChange: (font: GoogleFont) => void;
  onPaletteChange: (palette: ThemePalette) => void;
  onTemplateChange: (value: TemplateId) => void;
  onToggleResumeDark: () => void;
  paletteId: string;
  palettes: ThemePalette[];
  templateId: TemplateId;
  templates: TemplateOption[];
}

/** Design tab of the workspace: layout, colors, typography, and page options. */
function DesignPanel({
  colors,
  fontFamily,
  isResumeDark,
  onColorsChange,
  onFontChange,
  onPaletteChange,
  onTemplateChange,
  onToggleResumeDark,
  paletteId,
  palettes,
  templateId,
  templates,
}: DesignPanelProps) {
  const { t } = useTranslation();

  return (
    <div
      className="design-panel"
      // Template thumbnails preview the resume palette; the rest of the chrome ignores it.
      style={
        {
          "--color-primary": colors.primary,
          "--color-secondary": colors.secondary,
          "--color-accent": colors.accent,
        } as CSSProperties
      }
    >
      <CollapsibleSection icon={LayoutTemplate} isOpenByDefault title={t("templateLabel")}>
        <TemplateGallery onChange={onTemplateChange} templates={templates} value={templateId} />
      </CollapsibleSection>

      <CollapsibleSection icon={Palette} isOpenByDefault title={t("paletteLabel")}>
        <ColorPalettePicker
          label={t("paletteLabel")}
          onSelect={onPaletteChange}
          palettes={palettes}
          selectedId={paletteId}
        />
      </CollapsibleSection>

      <CollapsibleSection icon={Pipette} title={t("customColorsLabel")}>
        <ThemeCustomizer colors={colors} onChange={onColorsChange} />
      </CollapsibleSection>

      <CollapsibleSection icon={Type} isOpenByDefault title={t("fontLabel")}>
        <FontPicker onChange={onFontChange} value={fontFamily} />
      </CollapsibleSection>

      <CollapsibleSection icon={SlidersHorizontal} isOpenByDefault title={t("pageOptionsLabel")}>
        <Toggle
          isChecked={isResumeDark}
          label={t("resumeDarkModeLabel")}
          onChange={onToggleResumeDark}
        />
      </CollapsibleSection>
    </div>
  );
}

export default DesignPanel;
