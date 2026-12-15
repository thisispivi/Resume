import { Check, Circle, Minimize2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { GUIDE_STEPS } from "@/data/guideSteps";
import type { GuideStepId } from "@/data/guideSteps";

interface GuideProgressProps {
  doneIds: GuideStepId[];
  onDismiss: () => void;
  onGoToStep: (id: GuideStepId) => void;
}

/**
 * Floating progress ring that opens into a card with the steps left. It stays
 * out of the editor's way when collapsed and can be dismissed for good.
 */
function GuideProgress({ doneIds, onDismiss, onGoToStep }: GuideProgressProps) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const total = GUIDE_STEPS.length;
  const done = doneIds.length;
  const isComplete = done === total;
  const summary = t("guide.doneCount", { done, total });
  const ringRef = useRef<HTMLButtonElement>(null);
  const collapseRef = useRef<HTMLButtonElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  const close = () => {
    setIsOpen(false);
    ringRef.current?.focus();
  };

  useEffect(() => {
    const card = cardRef.current;
    if (!isOpen || !card) return;
    collapseRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setIsOpen(false);
      ringRef.current?.focus();
    };
    card.addEventListener("keydown", handleKeyDown);
    return () => card.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  return (
    <aside aria-label={t("guide.title")} className="guide-progress">
      <button
        aria-controls="guide-progress-card"
        aria-expanded={isOpen}
        className="guide-progress__ring"
        data-tooltip={t("tips.guide")}
        onClick={() => setIsOpen(true)}
        ref={ringRef}
        style={{ "--guide-progress": `${String((done / total) * 100)}%` } as React.CSSProperties}
        tabIndex={isOpen ? -1 : 0}
        type="button"
      >
        <span className="guide-progress__count">
          {done}/{total}
        </span>
        <span className="guide-progress__sr">{`${t("guide.title")}: ${summary}`}</span>
      </button>

      <div
        aria-labelledby="guide-progress-title"
        className={`guide-progress__card${isOpen ? " guide-progress__card--open" : ""}`}
        id="guide-progress-card"
        inert={!isOpen}
        ref={cardRef}
        role="group"
      >
        <div className="guide-progress__header">
          <div>
            <h2 className="guide-progress__title" id="guide-progress-title">
              {isComplete ? t("guide.doneTitle") : t("guide.title")}
            </h2>
            <p className="guide-progress__summary">{isComplete ? t("guide.doneBody") : summary}</p>
          </div>
          <button
            aria-label={t("guide.collapse")}
            className="guide-progress__action"
            data-tooltip={t("guide.collapse")}
            onClick={close}
            ref={collapseRef}
            type="button"
          >
            <Minimize2 aria-hidden="true" className="icon icon--sm" />
          </button>
          <button
            aria-label={t("guide.dismiss")}
            className="guide-progress__action"
            data-tooltip={t("guide.dismiss")}
            onClick={onDismiss}
            type="button"
          >
            <X aria-hidden="true" className="icon icon--sm" />
          </button>
        </div>
        <ul className="guide-progress__steps">
          {GUIDE_STEPS.map((step) => {
            const isDone = doneIds.includes(step.id);
            return (
              <li key={step.id}>
                <button
                  className={`guide-progress__step${isDone ? " guide-progress__step--done" : ""}`}
                  onClick={() => {
                    close();
                    onGoToStep(step.id);
                  }}
                  type="button"
                >
                  {isDone ? (
                    <Check aria-hidden="true" className="icon icon--sm" />
                  ) : (
                    <Circle aria-hidden="true" className="icon icon--sm" />
                  )}
                  <span>{t(`guide.steps.${step.id}.label`)}</span>
                  <span className="guide-progress__status">
                    {isDone ? t("guide.stepDone") : t("guide.stepTodo")}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </aside>
  );
}

export default GuideProgress;
