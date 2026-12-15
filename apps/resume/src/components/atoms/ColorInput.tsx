import { useState } from "react";
import type { ChangeEvent } from "react";
import { HexColorPicker } from "react-colorful";
import { useTranslation } from "react-i18next";

interface ColorInputProps {
  id: string;
  label: string;
  value: string;
  /** What the color is used for, shown as a tooltip on the label. */
  help: string;
  onChange: (value: string) => void;
}

const HEX_COLOR = /^#[0-9a-f]{6}$/i;

/** Labeled color control: a swatch that opens a picker, and a hex field. */
function ColorInput({ help, id, label, value, onChange }: ColorInputProps) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  // Typing passes through partial values that are not colors yet.
  const [draft, setDraft] = useState<string | null>(null);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const next = event.target.value.trim();
    setDraft(next);
    if (HEX_COLOR.test(next)) onChange(next.toLowerCase());
  };

  return (
    <div className="color-input">
      <label className="color-input__label" data-tooltip={help} htmlFor={id}>
        {label}
      </label>
      <button
        aria-controls={`${id}-picker`}
        aria-expanded={isOpen}
        aria-label={t("pickColor", { color: label })}
        className="color-input__swatch"
        onClick={() => setIsOpen((open) => !open)}
        style={{ backgroundColor: value }}
        type="button"
      />
      <input
        className="color-input__field"
        id={id}
        maxLength={7}
        onBlur={() => setDraft(null)}
        onChange={handleChange}
        spellCheck={false}
        type="text"
        value={draft ?? value}
      />
      {isOpen ? (
        <div className="color-input__picker" id={`${id}-picker`}>
          <HexColorPicker
            color={value}
            onChange={(next) => {
              setDraft(null);
              onChange(next);
            }}
          />
        </div>
      ) : null}
    </div>
  );
}

export default ColorInput;
