import { useId } from "react";

interface CheckboxProps {
  label: string;
  /** Short help shown under the label and read with the field. */
  hint?: string;
  isChecked: boolean;
  onChange: (isChecked: boolean) => void;
}

/** Labeled checkbox used for boolean entry fields such as "I currently work here". */
function Checkbox({ hint, label, isChecked, onChange }: CheckboxProps) {
  const id = useId();
  const hintId = `${id}-hint`;

  return (
    <div className="checkbox">
      <input
        aria-describedby={hint ? hintId : undefined}
        checked={isChecked}
        className="checkbox__input"
        id={id}
        onChange={(event) => onChange(event.target.checked)}
        type="checkbox"
      />
      <label className="checkbox__label" htmlFor={id}>
        {label}
      </label>
      {hint ? (
        <p className="checkbox__hint" id={hintId}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export default Checkbox;
