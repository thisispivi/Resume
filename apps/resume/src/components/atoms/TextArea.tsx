import { useId } from "react";
import type { TextareaHTMLAttributes } from "react";

interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  /** Short help shown under the label and read with the field. */
  hint?: string;
}

/** Labeled textarea field for multi-line content like summaries and descriptions. */
function TextArea({ hint, label, ...props }: TextAreaProps) {
  const id = useId();
  const hintId = `${id}-hint`;

  return (
    <div className="text-input">
      <label className="text-input__label" htmlFor={id}>
        {label}
      </label>
      {hint ? (
        <p className="text-input__hint" id={hintId}>
          {hint}
        </p>
      ) : null}
      <textarea
        {...props}
        aria-describedby={hint ? hintId : undefined}
        className="text-input__field text-input__field--textarea"
        id={id}
      />
    </div>
  );
}

export default TextArea;
