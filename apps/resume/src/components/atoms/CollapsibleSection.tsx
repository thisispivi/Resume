import { ChevronDown, Info } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { useIsCompact } from "@/context/useIsCompact";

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
 * One editor section. Wide screens use a native `<details>` accordion; compact
 * ones show a single section picked from the rail, so it is a plain panel.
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
  const isCompact = useIsCompact();
  const className = `collapsible${isCurrent ? "" : " collapsible--off-screen"}`;
  const header = (
    <>
      {isCompact ? null : (
        <ChevronDown aria-hidden="true" className="collapsible__marker icon icon--sm" />
      )}
      <Icon aria-hidden="true" className="collapsible__icon icon" />
      {isCompact ? (
        <h2 className="collapsible__title">{title}</h2>
      ) : (
        <span className="collapsible__title">{title}</span>
      )}
      {help ? (
        <span className="collapsible__info" data-tooltip={help} data-tooltip-tap="">
          <Info aria-hidden="true" className="icon icon--sm" />
        </span>
      ) : null}
      {badge ? <span className="collapsible__badge">{badge}</span> : null}
    </>
  );
  const body = (
    <div className="collapsible__body">
      <div className="collapsible__inner">{children}</div>
    </div>
  );

  return isCompact ? (
    <section aria-label={title} className={`${className} collapsible--static`} id={id}>
      <div className="collapsible__header">{header}</div>
      {body}
    </section>
  ) : (
    <details className={className} id={id} open={isOpenByDefault}>
      <summary className="collapsible__summary" data-tooltip={help}>
        {header}
      </summary>
      {body}
    </details>
  );
}

export default CollapsibleSection;
