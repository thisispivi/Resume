import { Check } from "lucide-react";
import { useId } from "react";
import { useTranslation } from "react-i18next";
import Button from "@/components/atoms/Button";
import { GUIDE_STEPS } from "@/data/guideSteps";
import type { GuideStepId } from "@/data/guideSteps";

interface GuideStepsProps {
  doneIds: GuideStepId[];
  onSelect: (id: GuideStepId) => void;
}

/** Shows the next step towards a finished resume and lets the user jump to any step. */
function GuideSteps({ doneIds, onSelect }: GuideStepsProps) {
  const { t } = useTranslation();
  const titleId = useId();
  const nextIndex = GUIDE_STEPS.findIndex((step) => !doneIds.includes(step.id));
  const next = nextIndex === -1 ? null : GUIDE_STEPS[nextIndex];
  const total = GUIDE_STEPS.length;

  return (
    <section aria-labelledby={titleId} className="guide">
      <div className="guide__head">
        <h2 className="guide__title" id={titleId}>
          {next ? t("guide.stepCount", { current: nextIndex + 1, total }) : t("guide.doneTitle")}
        </h2>
        <span className="guide__value">
          {t("guide.doneCount", { done: doneIds.length, total })}
        </span>
      </div>
      <div aria-hidden="true" className="guide__track">
        <div
          className="guide__bar"
          style={{ transform: `scaleX(${String(doneIds.length / total)})` }}
        />
      </div>

      <div className="guide__next">
        <p className="guide__text">
          {next ? t(`guide.steps.${next.id}.action`) : t("guide.doneBody")}
        </p>
        {next ? (
          <Button onClick={() => onSelect(next.id)} size="sm">
            <next.icon aria-hidden="true" className="icon icon--sm" />
            {t(`guide.steps.${next.id}.button`)}
          </Button>
        ) : null}
      </div>

      <details className="guide__all">
        <summary className="guide__summary">{t("guide.allSteps")}</summary>
        <ol className="guide__steps">
          {GUIDE_STEPS.map((step, index) => {
            const isDone = doneIds.includes(step.id);
            return (
              <li key={step.id}>
                <button
                  aria-current={step === next ? "step" : undefined}
                  className={`guide__step${isDone ? " guide__step--done" : ""}`}
                  onClick={() => onSelect(step.id)}
                  type="button"
                >
                  <span aria-hidden="true" className="guide__marker">
                    {isDone ? <Check className="icon icon--xs" /> : index + 1}
                  </span>
                  <span className="guide__label">{t(`guide.steps.${step.id}.label`)}</span>
                  <span className="guide__state">
                    {isDone ? t("guide.stepDone") : t("guide.stepTodo")}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </details>
    </section>
  );
}

export default GuideSteps;
