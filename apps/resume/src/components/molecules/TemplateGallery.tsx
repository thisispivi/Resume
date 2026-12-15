import { useId, useState } from "react";
import {
  Briefcase,
  Columns2,
  Image,
  LayoutGrid,
  RectangleVertical,
  ScanText,
  Sparkles,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { TemplateId, TemplateLayout, TemplateOption, TemplateTag } from "@/types";

interface TemplateGalleryProps {
  templates: TemplateOption[];
  value: TemplateId;
  onChange: (value: TemplateId) => void;
}

type Filter = "all" | TemplateTag | "one-column" | "two-column";

const FILTERS: Filter[] = ["all", "ats", "one-column", "two-column", "photo", "creative", "formal"];

const FILTER_ICONS: Record<Filter, LucideIcon> = {
  all: LayoutGrid,
  ats: ScanText,
  "one-column": RectangleVertical,
  "two-column": Columns2,
  photo: Image,
  creative: Sparkles,
  formal: Briefcase,
};

const isOneColumn = (layout: TemplateLayout) => layout === "single" || layout === "gutter";

const matches = (template: TemplateOption, filter: Filter) => {
  if (filter === "all") return true;
  if (filter === "one-column") return isOneColumn(template.layout);
  if (filter === "two-column") return !isOneColumn(template.layout);
  return template.tags.includes(filter);
};

/** Placeholder text lines inside a thumbnail. */
const lines = (count: number) =>
  Array.from({ length: count }, (_, index) => (
    <span className="template-thumb__line" key={index} />
  ));

/** Schematic preview of a template's page structure, drawn from theme colors. */
function TemplateThumb({ layout }: { layout: TemplateLayout }) {
  const hasAside = !isOneColumn(layout);
  return (
    <span aria-hidden="true" className={`template-thumb template-thumb--${layout}`}>
      {layout === "sidebar-left" ? null : <span className="template-thumb__banner" />}
      <span className="template-thumb__body">
        {layout === "gutter" ? <span className="template-thumb__gutter">{lines(3)}</span> : null}
        <span className="template-thumb__main">
          <span className="template-thumb__heading" />
          {lines(hasAside ? 5 : 6)}
        </span>
        {hasAside ? <span className="template-thumb__aside">{lines(4)}</span> : null}
      </span>
    </span>
  );
}

/** Grid of resume templates with tag filters, split into standard and Bold styles. */
function TemplateGallery({ onChange, templates, value }: TemplateGalleryProps) {
  const { t } = useTranslation();
  const [filter, setFilter] = useState<Filter>("all");
  const boldTitleId = useId();
  const visible = templates.filter((template) => matches(template, filter));
  const selected = templates.find((template) => template.id === value);
  const label = (template: TemplateOption) =>
    t(`templateNames.${template.id}`, template.fallbackLabel);

  const renderCards = (group: TemplateOption[]) => (
    <div className="template-gallery__grid">
      {group.map((template) => {
        const isActive = template.id === value;
        return (
          <button
            aria-pressed={isActive}
            className={`template-gallery__card${isActive ? " template-gallery__card--active" : ""}`}
            data-tooltip={t(`templateDescriptions.${template.id}`)}
            key={template.id}
            onClick={() => onChange(template.id)}
            type="button"
          >
            <TemplateThumb layout={template.layout} />
            <span className="template-gallery__label">{label(template)}</span>
          </button>
        );
      })}
    </div>
  );

  const standard = visible.filter((template) => template.group !== "bold");
  const bold = visible.filter((template) => template.group === "bold");

  return (
    <div className="template-gallery">
      <div
        aria-label={t("templateFilters.label")}
        className="template-gallery__filters"
        role="group"
      >
        {FILTERS.map((option) => {
          const Icon = FILTER_ICONS[option];
          return (
            <button
              aria-pressed={filter === option}
              className={`template-gallery__filter${filter === option ? " template-gallery__filter--active" : ""}`}
              data-tooltip={t(`tips.filters.${option}`)}
              key={option}
              onClick={() => setFilter(option)}
              type="button"
            >
              <Icon aria-hidden="true" className="icon icon--sm" />
              {t(`templateFilters.${option}`)}
            </button>
          );
        })}
      </div>

      {selected ? (
        <p className="template-gallery__about">
          <strong>{label(selected)}</strong> {t(`templateDescriptions.${selected.id}`)}{" "}
          <span className="template-gallery__fonts">
            {t("templateFontPair", {
              heading: selected.fonts.heading,
              body: selected.fonts.body,
            })}
          </span>
        </p>
      ) : null}

      {standard.length > 0 ? renderCards(standard) : null}
      {bold.length > 0 ? (
        <section aria-labelledby={boldTitleId} className="template-gallery__group">
          <h3 className="template-gallery__group-title" id={boldTitleId}>
            {t("templateGroupBold")}
          </h3>
          <p className="template-gallery__group-note">{t("templateGroupBoldNote")}</p>
          {renderCards(bold)}
        </section>
      ) : null}
      {visible.length === 0 ? (
        <p className="template-gallery__empty">{t("templateFilters.empty")}</p>
      ) : null}
    </div>
  );
}

export default TemplateGallery;
