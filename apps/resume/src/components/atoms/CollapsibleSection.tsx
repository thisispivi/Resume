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
  isOpenByDefault = false,
  title,
}: CollapsibleSectionProps) {
  return (
    <details className="collapsible" id={id} open={isOpenByDefault}>
      <summary className="collapsible__summary">
        <ChevronDown aria-hidden="true" className="collapsible__marker icon icon--sm" />
        <Icon aria-hidden="true" className="collapsible__icon icon" />
        <span className="collapsible__title">{title}</span>
        {badge ? <span className="collapsible__badge">{badge}</span> : null}
      </summary>
      <div className="collapsible__body">{children}</div>
    </details>
  );
}

export default CollapsibleSection;
