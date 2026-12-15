import { ChevronDown, Info } from "lucide-react";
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
  /** Explains what the section is for; shown as a tooltip on its header. */
  help?: string;
}

/**
 * Disclosure panel for one editor section, built on native `<details>` so
 * keyboard access, screen-reader semantics, and find-in-page all work without
 * extra state.
 */
function CollapsibleSection({
  badge,
  children,
  help,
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
      <summary className="collapsible__summary" data-tooltip={help}>
        <ChevronDown aria-hidden="true" className="collapsible__marker icon icon--sm" />
        <Icon aria-hidden="true" className="collapsible__icon icon" />
        <span className="collapsible__title">{title}</span>
        {help ? <Info aria-hidden="true" className="collapsible__info icon icon--sm" /> : null}
        {badge ? <span className="collapsible__badge">{badge}</span> : null}
      </summary>
      <div className="collapsible__body">
        <div className="collapsible__inner">{children}</div>
      </div>
    </details>
  );
}

export default CollapsibleSection;
