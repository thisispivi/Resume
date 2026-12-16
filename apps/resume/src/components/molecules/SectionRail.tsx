import { ChevronLeft, ChevronRight } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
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
  const trackRef = useRef<HTMLElement>(null);
  const [hidden, setHidden] = useState({ before: false, after: false });

  const measure = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const before = track.scrollLeft > 1;
    const after = track.scrollLeft + track.clientWidth < track.scrollWidth - 1;
    setHidden((current) =>
      current.before === before && current.after === after ? current : { before, after },
    );
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    return () => observer.disconnect();
  }, [measure]);

  const scrollBehavior = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";

  useEffect(() => {
    const track = trackRef.current;
    const chip = track?.querySelector<HTMLElement>("[aria-current]");
    if (!track || !chip) return;
    const left = chip.offsetLeft - (track.clientWidth - chip.offsetWidth) / 2;
    track.scrollTo({ left, behavior: scrollBehavior() });
  }, [activeId]);

  const page = (direction: number) => {
    const track = trackRef.current;
    track?.scrollBy({ left: direction * track.clientWidth * 0.8, behavior: scrollBehavior() });
  };

  // The buttons only repeat what Tab and swiping already do, so they stay out of the tab order.
  const arrow = (direction: -1 | 1) => {
    const label = t(direction < 0 ? "editor.rail.previous" : "editor.rail.next");
    const Icon = direction < 0 ? ChevronLeft : ChevronRight;
    return (
      <button
        aria-label={label}
        className={`section-rail__arrow section-rail__arrow--${direction < 0 ? "previous" : "next"}`}
        data-tooltip={label}
        onClick={() => page(direction)}
        tabIndex={-1}
        type="button"
      >
        <Icon aria-hidden="true" className="icon icon--sm" />
      </button>
    );
  };

  return (
    <div className="section-rail">
      {hidden.before ? arrow(-1) : null}
      <nav
        aria-label={t("editor.rail.label")}
        className="section-rail__track"
        onScroll={measure}
        ref={trackRef}
      >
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
      {hidden.after ? arrow(1) : null}
    </div>
  );
}

export default SectionRail;
