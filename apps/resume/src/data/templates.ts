import type { TemplateOption } from "@/types";

/**
 * Available resume layout templates with i18n label keys.
 *
 * `layout` drives the schematic thumbnail in the template gallery — it is a
 * coarse description of the page structure, not a rendering instruction.
 */
export const TEMPLATE_OPTIONS: TemplateOption[] = [
  { id: "modern", fallbackLabel: "Modern", layout: "sidebar-left" },
  { id: "classic", fallbackLabel: "Classic", layout: "columns" },
  { id: "minimal", fallbackLabel: "Minimal", layout: "single" },
  { id: "split", fallbackLabel: "Split", layout: "sidebar-left" },
  {
    id: "executive",
    fallbackLabel: "Executive",
    layout: "columns",
  },
  { id: "creative", fallbackLabel: "Creative", layout: "banner" },
  { id: "compact", fallbackLabel: "Compact", layout: "sidebar-left" },
  { id: "elegant", fallbackLabel: "Elegant", layout: "columns" },
  { id: "timeline", fallbackLabel: "Timeline", layout: "single" },
  {
    id: "portfolio",
    fallbackLabel: "Portfolio",
    layout: "sidebar-left",
  },
  {
    id: "editorial",
    fallbackLabel: "Editorial",
    layout: "sidebar-right",
  },
  { id: "bold", fallbackLabel: "Bold", layout: "banner" },
  { id: "banner", fallbackLabel: "Banner", layout: "banner" },
  { id: "geometric", fallbackLabel: "Geometric", layout: "single" },
  { id: "neo", fallbackLabel: "Neo", layout: "columns" },
];
