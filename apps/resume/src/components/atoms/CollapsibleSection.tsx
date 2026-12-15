import { ChevronDown } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

interface CollapsibleSectionProps {
  title: string;
  children: ReactNode;
  /** Small counter shown next to the title, e.g. the number of entries. */
  badge?: number;
  /** Icon that hints at what the section holds. */
  icon: LucideIcon;
  /** Lets the guide open and scroll to this section. */
  id?: string;
  isOpenByDefault?: boolean;
  /** When false the section is hidden on phones, where the section rail shows one at a time. */
  isCurrent?: boolean;
}

/**
 * Disclosure panel for one editor section, built on native `<details>` so
 * keyboard access, screen-reader semantics, and find-in-page all work without
 * extra state.
 */
function CollapsibleSection({
  badge,
  children,
  icon: Icon,
  id,
  isCurrent = true,
  isOpenByDefault = false,
  title,
}: CollapsibleSectionProps) {
  return (
    <details
      className={`collapsible${isCurrent ? "" : " collapsible--off-screen"}`}
      id={id}
      open={isOpenByDefault}
    >
      <summary className="collapsible__summary">
        <ChevronDown aria-hidden="true" className="collapsible__marker icon icon--sm" />
        <Icon aria-hidden="true" className="collapsible__icon icon" />
        <span className="collapsible__title">{title}</span>
        {badge ? <span className="collapsible__badge">{badge}</span> : null}
      </summary>
      <div className="collapsible__body">
        <div className="collapsible__inner">{children}</div>
      </div>
    </details>
  );
}

export default CollapsibleSection;
