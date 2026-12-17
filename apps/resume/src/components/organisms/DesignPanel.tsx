import { useRef } from "react";
import SectionRail from "@/components/molecules/SectionRail";
import { useIsCompact } from "@/context/useIsCompact";
import { useSectionSpy } from "@/context/useSectionSpy";
import { LayoutTemplate, Palette, Pipette, SlidersHorizontal, Type } from "lucide-react";
import type { CSSProperties } from "react";
import { useTranslation } from "react-i18next";
import Button from "@/components/atoms/Button";
import CollapsibleSection from "@/components/atoms/CollapsibleSection";
import TextInput from "@/components/atoms/TextInput";
import Toggle from "@/components/atoms/Toggle";
import ColorPalettePicker from "@/components/molecules/ColorPalettePicker";
import FontPicker from "@/components/molecules/FontPicker";
import TemplateGallery from "@/components/molecules/TemplateGallery";
import ThemeCustomizer from "@/components/molecules/ThemeCustomizer";
import type { TemplateId, TemplateOption, ThemeColors, ThemePalette } from "@/types";
import { matchesSearch } from "@/utils/search";

interface DesignPanelProps {
  isGuideVisible: boolean;
  activeCustomPalette: ThemePalette | null;
  colors: ThemeColors;
  fontOverride: string | null;
  isResumeDark: boolean;
  hasSectionIcons: boolean;
  onSectionIconsChange: (hasSectionIcons: boolean) => void;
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
  hasSectionIcons,
  isResumeDark,
  onSectionIconsChange,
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
  isGuideVisible,
  templateId,
  templates,
}: DesignPanelProps) {
  const { t } = useTranslation();
  const panelRef = useRef<HTMLDivElement>(null);
  const isCompact = useIsCompact();
  const { activeId, selectSection } = useSectionSpy(panelRef, "design-template", isCompact);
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
  return (
    <div
      className="design-panel"
      ref={panelRef}
      // Template thumbnails preview the resume palette; the rest of the chrome ignores it.
      style={
        {
          "--color-primary": colors.primary,
          "--color-secondary": colors.secondary,
          "--color-accent": colors.accent,
        } as CSSProperties
      }
    >
      <SectionRail
        activeId={activeId}
        items={[
          {
            id: "design-template",
            label: t("templateLabel"),
            icon: LayoutTemplate,
            help: t("tips.design.template"),
          },
          {
            id: "design-palette",
            label: t("paletteLabel"),
            icon: Palette,
            help: t("tips.design.palette"),
          },
          {
            id: "design-colors",
            label: t("customColorsLabel"),
            icon: Pipette,
            help: t("tips.design.customColors"),
          },
          {
            id: "design-font",
            label: t("fontLabel"),
            icon: Type,
            help: t("tips.design.font"),
          },
          {
            id: "design-page",
            label: t("pageOptionsLabel"),
            icon: SlidersHorizontal,
            help: t("tips.design.page"),
          },
        ]}
        onSelect={selectSection}
      />
      <CollapsibleSection
        help={t("tips.design.template")}
        icon={LayoutTemplate}
        id="design-template"
        isCurrent={activeId === "design-template"}
        isOpenByDefault
        title={t("templateLabel")}
      >
        {isGuideVisible ? <p className="panel-hint">{t("guide.steps.style.action")}</p> : null}
        <TextInput
          label={t("templateSearchLabel")}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder={t("templateSearchPlaceholder")}
          value={search}
        />
        {matchingTemplates.length === 0 ? (
          <div role="status">
            <p>{t("templateSearchEmpty")}</p>
            <Button onClick={() => onSearchChange("")} size="sm" variant="ghost">
              {t("templateSearchClear")}
            </Button>
          </div>
        ) : null}
        <TemplateGallery
          onChange={onTemplateChange}
          templates={matchingTemplates}
          value={templateId}
        />
      </CollapsibleSection>

      <CollapsibleSection
        help={t("tips.design.palette")}
        icon={Palette}
        id="design-palette"
        isCurrent={activeId === "design-palette"}
        isOpenByDefault
        title={t("paletteLabel")}
      >
        <ColorPalettePicker
          label={t("paletteLabel")}
          onSelect={onPaletteChange}
          palettes={palettes}
          selectedId={paletteId}
          suggestedIds={suggestedPaletteIds}
        />
      </CollapsibleSection>

      <CollapsibleSection
        help={t("tips.design.customColors")}
        icon={Pipette}
        id="design-colors"
        isCurrent={activeId === "design-colors"}
        title={t("customColorsLabel")}
      >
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

      <CollapsibleSection
        help={t("tips.design.font")}
        icon={Type}
        id="design-font"
        isCurrent={activeId === "design-font"}
        isOpenByDefault
        title={t("fontLabel")}
      >
        <FontPicker onChange={onFontChange} value={fontOverride} />
      </CollapsibleSection>

      <CollapsibleSection
        help={t("tips.design.page")}
        icon={SlidersHorizontal}
        id="design-page"
        isCurrent={activeId === "design-page"}
        isOpenByDefault
        title={t("pageOptionsLabel")}
      >
        <Toggle
          isChecked={hasSectionIcons}
          label={t("sectionIconsLabel")}
          onChange={() => onSectionIconsChange(!hasSectionIcons)}
        />
        <div data-tooltip={t("tips.darkResume")}>
          <Toggle
            isChecked={isResumeDark}
            label={t("resumeDarkModeLabel")}
            onChange={onToggleResumeDark}
          />
        </div>
      </CollapsibleSection>
    </div>
  );
}

export default DesignPanel;
