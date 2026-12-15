import { Minus, Plus } from "lucide-react";
import { useEffect, useRef, useState, ViewTransition } from "react";
import type { CSSProperties, ReactNode } from "react";
import { useTranslation } from "react-i18next";
import Spinner from "@/components/atoms/Spinner";

import { A4_HEIGHT_PX, A4_WIDTH_PX } from "@/data/resumePage";
import { pageBreaks } from "@/utils/print";

const ZOOM_STEPS = [0.5, 0.75, 1, 1.25, 1.5];

interface PreviewStageProps {
  children: ReactNode;
  /** CSS custom properties describing the resume palette and font. */
  themeStyle: CSSProperties;
  isResumeDark: boolean;
  isFontLoading: boolean;
  /** Called with the editor section id of the resume part that was clicked. */
  onEditSection: (id: string) => void;
}

/**
 * Scrollable A4 stage around the rendered resume.
 *
 * The page is scaled to fit the available width and can be zoomed further by
 * the user. Dashed guides mark where each PDF page will break; they live
 * outside the printed element and are hidden in print.
 */
function PreviewStage({
  children,
  isFontLoading,
  isResumeDark,
  onEditSection,
  themeStyle,
}: PreviewStageProps) {
  const { t } = useTranslation();
  const containerRef = useRef<HTMLDivElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const [fitScale, setFitScale] = useState(1);
  const [zoomIndex, setZoomIndex] = useState(2);
  const [pageHeight, setPageHeight] = useState(A4_HEIGHT_PX);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new ResizeObserver(([entry]) => {
      setFitScale(Math.min(1, entry.contentRect.width / A4_WIDTH_PX));
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const page = pageRef.current;
    if (!page) return;

    const observer = new ResizeObserver(([entry]) => {
      setPageHeight(Math.max(A4_HEIGHT_PX, entry.contentRect.height));
    });
    observer.observe(page);
    return () => observer.disconnect();
  }, []);

  // Click-to-edit is a pointer shortcut; keyboard users reach every section through the section rail.
  useEffect(() => {
    const page = pageRef.current;
    if (!page) return;
    const handleClick = (event: MouseEvent) => {
      const id =
        event.target instanceof Element
          ? event.target.closest("[data-section]")?.getAttribute("data-section")
          : null;
      if (id) onEditSection(id);
    };
    page.addEventListener("click", handleClick);
    return () => page.removeEventListener("click", handleClick);
  }, [onEditSection]);

  const scale = fitScale * ZOOM_STEPS[zoomIndex];
  const breaks = pageBreaks(pageHeight);
  const pageCount = breaks.length + 1;

  return (
    <div className="preview-stage">
      <div className="preview-stage__toolbar">
        <div className="preview-stage__zoom">
          <button
            aria-label={t("preview.zoomOut")}
            className="preview-stage__zoom-btn"
            data-tooltip={t("tips.zoomOut")}
            disabled={zoomIndex === 0}
            onClick={() => setZoomIndex((index) => Math.max(0, index - 1))}
            type="button"
          >
            <Minus aria-hidden="true" className="icon icon--sm" />
          </button>
          <span className="preview-stage__zoom-value">{Math.round(scale * 100)}%</span>
          <button
            aria-label={t("preview.zoomIn")}
            className="preview-stage__zoom-btn"
            data-tooltip={t("tips.zoomIn")}
            disabled={zoomIndex === ZOOM_STEPS.length - 1}
            onClick={() => setZoomIndex((index) => Math.min(ZOOM_STEPS.length - 1, index + 1))}
            type="button"
          >
            <Plus aria-hidden="true" className="icon icon--sm" />
          </button>
        </div>
        <span className="preview-stage__pages" data-tooltip={t("tips.pages")}>
          {t("preview.pageCount", { count: pageCount })}
        </span>
      </div>

      {/* Wraps the scroll box, not the page, so the snapshot stays clipped to the stage. */}
      <ViewTransition default="none" update={{ default: "none", "resume-switch": "resume-switch" }}>
        <div className="preview-stage__scroll" ref={containerRef}>
          <div
            className="preview-stage__sizer"
            style={{ width: A4_WIDTH_PX * scale, height: pageHeight * scale }}
          >
            <div
              className="preview-stage__scaler"
              style={{ transform: `scale(${String(scale)})`, width: A4_WIDTH_PX }}
            >
              <div
                className="preview-wrapper"
                data-theme={isResumeDark ? "dark" : "light"}
                ref={pageRef}
                style={themeStyle}
              >
                {children}
                {breaks.length > 0 ? (
                  <div aria-hidden="true" className="preview-stage__guides">
                    {breaks.map((top, index) => (
                      <span className="preview-stage__guide" key={top} style={{ top }}>
                        <span className="preview-stage__guide-label">
                          {t("preview.pageBreak", { page: index + 2 })}
                        </span>
                      </span>
                    ))}
                  </div>
                ) : null}
                {isFontLoading ? (
                  <div className="preview-stage__loading">
                    <Spinner size={40} />
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </ViewTransition>
    </div>
  );
}

export default PreviewStage;
