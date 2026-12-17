import { isOneColumn } from "@/data/templates";
import type { TemplateLayout } from "@/types";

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

export default TemplateThumb;
