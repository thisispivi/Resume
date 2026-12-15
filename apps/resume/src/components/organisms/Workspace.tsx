import { useId, useRef, ViewTransition } from "react";
import { X } from "lucide-react";
import type { KeyboardEvent, ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { WORKSPACE_TABS } from "@/data/workspaceTabs";
import type { WorkspaceTab } from "@/data/workspaceTabs";

interface WorkspaceProps {
  activeTab: WorkspaceTab;
  guideDone: number;
  guideTotal: number;
  showGuide: boolean;
  onDismissGuide: () => void;
  onTabChange: (tab: WorkspaceTab) => void;
  panels: Record<WorkspaceTab, ReactNode>;
  isHiddenOnMobile: boolean;
}

function Workspace({
  activeTab,
  guideDone,
  guideTotal,
  showGuide,
  onDismissGuide,
  panels,
  isHiddenOnMobile,
  onTabChange,
}: WorkspaceProps) {
  const { t } = useTranslation();
  const id = useId();
  const tabsRef = useRef<HTMLDivElement>(null);

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const count = WORKSPACE_TABS.length;
    const offsets: Record<string, number | undefined> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      Home: -index,
      End: count - index - 1,
    };
    const offset = offsets[event.key];
    if (offset === undefined) return;
    event.preventDefault();
    const next = WORKSPACE_TABS[(index + offset + count) % count].id;
    onTabChange(next);
    tabsRef.current?.querySelector<HTMLButtonElement>(`[id="${id}-${next}"]`)?.focus();
  };

  return (
    <aside className={`workspace${isHiddenOnMobile ? " workspace--hidden-mobile" : ""}`}>
      <div
        aria-label={t("workspace.label")}
        className="workspace__tabs"
        ref={tabsRef}
        role="tablist"
      >
        {WORKSPACE_TABS.map((tab, index) => (
          <button
            aria-controls={`${id}-panel-${tab.id}`}
            aria-selected={activeTab === tab.id}
            className={`workspace__tab${activeTab === tab.id ? " workspace__tab--active" : ""}`}
            id={`${id}-${tab.id}`}
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            role="tab"
            tabIndex={activeTab === tab.id ? 0 : -1}
            type="button"
          >
            <tab.icon aria-hidden="true" className="icon icon--sm" />
            {t(tab.labelKey)}
          </button>
        ))}
      </div>
      {showGuide ? (
        <div className="workspace__guide-progress">
          <span>{t("guide.doneCount", { done: guideDone, total: guideTotal })}</span>
          <button
            aria-label={t("guide.dismiss")}
            onClick={() => {
              onDismissGuide();
              tabsRef.current?.querySelector<HTMLButtonElement>('[aria-selected="true"]')?.focus();
            }}
            title={t("guide.dismiss")}
            type="button"
          >
            <X aria-hidden="true" className="icon icon--sm" />
          </button>
        </div>
      ) : null}
      <ViewTransition
        default="none"
        update={{ default: "none", "workspace-tab": "workspace-panel" }}
      >
        <div className="workspace__panels">
          {WORKSPACE_TABS.map((tab) => (
            <div
              aria-labelledby={`${id}-${tab.id}`}
              className="workspace__content"
              hidden={activeTab !== tab.id}
              id={`${id}-panel-${tab.id}`}
              key={tab.id}
              role="tabpanel"
              tabIndex={0}
            >
              {panels[tab.id]}
            </div>
          ))}
        </div>
      </ViewTransition>
    </aside>
  );
}

export default Workspace;
