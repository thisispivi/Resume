import { LayoutTemplate, Palette, Pipette, SlidersHorizontal, Type } from "lucide-react";
import type { CSSProperties } from "react";
import { useTranslation } from "react-i18next";
import CollapsibleSection from "@/components/atoms/CollapsibleSection";
import TextInput from "@/components/atoms/TextInput";
import Toggle from "@/components/atoms/Toggle";
import ColorPalettePicker from "@/components/molecules/ColorPalettePicker";
import FontPicker from "@/components/molecules/FontPicker";
import TemplateGallery from "@/components/molecules/TemplateGallery";
import ThemeCustomizer from "@/components/molecules/ThemeCustomizer";
import { RESUME_FONTS } from "@/data/fonts";
import type { TemplateId, TemplateOption, ThemeColors, ThemePalette } from "@/types";
import { matchesSearch } from "@/utils/search";

interface DesignPanelProps {
  showGuide: boolean;
  activeCustomPalette: ThemePalette | null;
  colors: ThemeColors;
  fontOverride: string | null;
  isResumeDark: boolean;
  onColorsChange: (colors: ThemeColors) => void;
  onDeletePalette: () => void;
  onFontChange: (family: string | null) => void;
  onPaletteChange: (palette: ThemePalette) => void;
  onRenamePalette: (name: string) => void;
  onSavePalette: (name: string) => void;
  onTemplateChange: (value: TemplateId) => void;
  onToggleResumeDark: () => void;
  paletteId: string;
  palettes: ThemePalette[];
  search: string;
  onSearchChange: (value: string) => void;
  suggestedPaletteIds: string[];
  templateId: TemplateId;
  templates: TemplateOption[];
}

/** Design tab of the workspace: layout, colors, typography, and page options. */
function DesignPanel({
  activeCustomPalette,
  colors,
  fontOverride,
  isResumeDark,
  onColorsChange,
  onDeletePalette,
  onFontChange,
  onPaletteChange,
  onRenamePalette,
  onSavePalette,
  onSearchChange,
  onTemplateChange,
  onToggleResumeDark,
  paletteId,
  palettes,
  search,
  suggestedPaletteIds,
  showGuide,
  templateId,
  templates,
}: DesignPanelProps) {
  const { t } = useTranslation();
  const selectedTemplate = templates.find((option) => option.id === templateId);
  const visibleColors = (selectedTemplate?.colors ?? []).filter(
    (color) => !isResumeDark || (color !== "background" && color !== "surface" && color !== "text"),
  );
  const matchingTemplates = templates.filter((template) =>
    [
      t(`templateNames.${template.id}`, template.fallbackLabel),
      ...template.tags.flatMap((tag) => [tag, t(`templateFilters.${tag}`)]),
    ].some((value) => matchesSearch(value, search)),
  );
  const matchingPalettes = palettes.filter((palette) => matchesSearch(palette.name, search));
  const matchingFonts = RESUME_FONTS.filter((font) => matchesSearch(font.family, search));
  const noResults =
    matchingTemplates.length === 0 &&
    matchingPalettes.length === 0 &&
    matchingFonts.length === 0 &&
    !matchesSearch(t("templateFontsLabel"), search);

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
      <TextInput
        label={t("designSearchLabel")}
        onChange={(event) => onSearchChange(event.target.value)}
        value={search}
      />
      {noResults ? <p role="status">{t("designSearchEmpty")}</p> : null}
      <CollapsibleSection icon={LayoutTemplate} isOpenByDefault title={t("templateLabel")}>
        {showGuide ? <p className="panel-hint">{t("guide.steps.style.action")}</p> : null}
        <TemplateGallery
          onChange={onTemplateChange}
          templates={matchingTemplates}
          value={templateId}
        />
      </CollapsibleSection>

      <CollapsibleSection icon={Palette} isOpenByDefault title={t("paletteLabel")}>
        <ColorPalettePicker
          label={t("paletteLabel")}
          onSelect={onPaletteChange}
          palettes={matchingPalettes}
          selectedId={paletteId}
          suggestedIds={suggestedPaletteIds}
        />
      </CollapsibleSection>

      <CollapsibleSection icon={Pipette} title={t("customColorsLabel")}>
        <ThemeCustomizer
          // A fresh name field for each palette.
          activePalette={activeCustomPalette}
          colors={colors}
          key={activeCustomPalette?.id ?? "unsaved"}
          onChange={onColorsChange}
          onDelete={onDeletePalette}
          onRename={onRenamePalette}
          onSave={onSavePalette}
          visibleColors={visibleColors}
        />
      </CollapsibleSection>

      <CollapsibleSection icon={Type} isOpenByDefault title={t("fontLabel")}>
        <FontPicker
          fonts={matchingFonts}
          onChange={onFontChange}
          search={search}
          value={fontOverride}
        />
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
