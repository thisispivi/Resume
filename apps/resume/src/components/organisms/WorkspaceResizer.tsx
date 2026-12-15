import type { ChangeEvent, PointerEvent } from "react";
import { useTranslation } from "react-i18next";
import { WORKSPACE_MAX_REM, WORKSPACE_MIN_REM } from "@/context/useWorkspaceWidth";

interface WorkspaceResizerProps {
  width: number;
  onChange: (rem: number) => void;
}

/**
 * Resizes the editor column. A native range input gives keyboard and screen
 * reader users the control; the strip beside it adds dragging for pointers.
 */
function WorkspaceResizer({ onChange, width }: WorkspaceResizerProps) {
  const { t } = useTranslation();

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const root = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const left = event.currentTarget.parentElement?.getBoundingClientRect().left ?? 0;
    onChange((event.clientX - left) / root);
  };

  return (
    <div className="workspace-resizer">
      <input
        aria-label={t("workspace.resize")}
        className="workspace-resizer__input"
        max={WORKSPACE_MAX_REM}
        min={WORKSPACE_MIN_REM}
        onChange={(event: ChangeEvent<HTMLInputElement>) => onChange(Number(event.target.value))}
        step={1.5}
        type="range"
        value={width}
      />
      <div
        aria-hidden="true"
        className="workspace-resizer__grip"
        onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)}
        onPointerMove={handlePointerMove}
      />
    </div>
  );
}

export default WorkspaceResizer;
