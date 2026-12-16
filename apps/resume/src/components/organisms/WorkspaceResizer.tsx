import { useRef } from "react";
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

  const dragStartRef = useRef({ x: 0, width: 0 });

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    // Stops the drag from selecting text across the page.
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    dragStartRef.current = { x: event.clientX, width };
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const root = parseFloat(getComputedStyle(document.documentElement).fontSize);
    onChange(dragStartRef.current.width + (event.clientX - dragStartRef.current.x) / root);
  };

  return (
    <div aria-label={t("workspace.resize")} className="workspace-resizer" role="region">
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
        data-tooltip={t("tips.resize")}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
      />
    </div>
  );
}

export default WorkspaceResizer;
