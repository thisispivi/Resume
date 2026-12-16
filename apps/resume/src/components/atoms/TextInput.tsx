import { useId } from "react";
import type { InputHTMLAttributes } from "react";

interface TextInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: string;
  /** Short help shown under the label and read with the field. */
  hint?: string;
  type?: "text" | "url" | "email" | "tel";
}

/** Labeled text input field styled consistently with the app theme. */
function TextInput({
  "aria-describedby": ariaDescribedBy,
  hint,
  label,
  type = "text",
  ...props
}: TextInputProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const describedBy =
    [hint ? hintId : "", ariaDescribedBy ?? ""].filter(Boolean).join(" ") || undefined;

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
      <input
        {...props}
        aria-describedby={describedBy}
        className="text-input__field"
        id={id}
        type={type}
      />
    </div>
  );
}

export default TextInput;
