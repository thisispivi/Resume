import type { LucideIcon } from "lucide-react";
import { useTranslation } from "react-i18next";

export interface RailItem {
  id: string;
  label: string;
  icon: LucideIcon;
  isFilled?: boolean;
  help: string;
}

interface SectionRailProps {
  activeId: string;
  items: RailItem[];
  onSelect: (id: string) => void;
}

/**
 * Sticky strip of section shortcuts. On wide screens it jumps through the long
 * editor; on phones it picks the one section that is shown.
 */
function SectionRail({ activeId, items, onSelect }: SectionRailProps) {
  const { t } = useTranslation();

  return (
    <nav aria-label={t("editor.rail.label")} className="section-rail">
      {items.map((item) => (
        <button
          aria-current={item.id === activeId ? "location" : undefined}
          className={`section-rail__chip${item.id === activeId ? " section-rail__chip--active" : ""}`}
          data-tooltip={item.help}
          key={item.id}
          onClick={() => onSelect(item.id)}
          type="button"
        >
          <item.icon aria-hidden="true" className="icon icon--sm" />
          {item.label}
          {item.isFilled ? (
            <>
              <span aria-hidden="true" className="section-rail__dot" />
              <span className="section-rail__sr">{t("editor.rail.filled")}</span>
            </>
          ) : null}
        </button>
      ))}
    </nav>
  );
}

export default SectionRail;
