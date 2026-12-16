import { useId } from "react";
import { useTranslation } from "react-i18next";
import Checkbox from "@/components/atoms/Checkbox";
import DateField from "@/components/atoms/DateField";
import StringListInput from "@/components/atoms/StringListInput";
import TextArea from "@/components/atoms/TextArea";
import TextInput from "@/components/atoms/TextInput";
import { readEntryField } from "@/utils/resume";
import { readWebsite } from "@/utils/urls";
import type { FieldDef } from "@/data/resumeSections";

interface EntryFieldsProps {
  fields: FieldDef[];
  /** Where the fields' hints and examples live under `help` in the locale files. */
  helpScope: string;
  entry: object;
  onChange: (key: string, value: unknown) => void;
}

const readText = (value: unknown) => (typeof value === "string" ? value : "");
const readList = (value: unknown) =>
  Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];

/**
 * Renders the editable fields of a single entry from its declarative FieldDef
 * list, so every resume section shares one form implementation.
 */
function EntryFields({ entry, fields, helpScope, onChange }: EntryFieldsProps) {
  const { t } = useTranslation();
  const fieldId = useId();
  // Section-specific help wins; shared fields such as dates fall back to `help.common`.
  const help = (key: string, part: "hint" | "example") =>
    t([`help.${helpScope}.${key}.${part}`, `help.common.${key}.${part}`], { defaultValue: "" }) ||
    undefined;

  return (
    <div className="entry-fields">
      {fields.map((field) => {
        if (field.hiddenWhenTrue && readEntryField(entry, field.hiddenWhenTrue) === true)
          return null;
        const value = readEntryField(entry, field.key);

        const label = t(field.labelKey);
        const hint = help(field.key, "hint");
        const placeholder = help(field.key, "example");
        const isWide = field.isWide || field.kind !== "month";
        const className = `entry-fields__field${isWide ? " entry-fields__field--wide" : ""}`;
        const text = readText(value);
        const invalidWebsite = field.kind === "url" && Boolean(text.trim()) && !readWebsite(text);
        const errorId = `${fieldId}-${field.key}-error`;

        return (
          <div className={className} key={field.key}>
            {field.kind === "text" || field.kind === "url" ? (
              <TextInput
                aria-describedby={invalidWebsite ? errorId : undefined}
                aria-invalid={invalidWebsite || undefined}
                hint={hint}
                inputMode={field.inputMode}
                label={label}
                onChange={(event) => onChange(field.key, event.target.value)}
                placeholder={placeholder}
                type={field.kind}
                value={text}
              />
            ) : null}
            {invalidWebsite ? (
              <p className="panel-error" id={errorId}>
                {t("editor.invalidWebsite")}
              </p>
            ) : null}

            {field.kind === "textarea" ? (
              <TextArea
                hint={hint}
                label={label}
                onChange={(event) => onChange(field.key, event.target.value)}
                placeholder={placeholder}
                rows={3}
                value={readText(value)}
              />
            ) : null}

            {field.kind === "month" || field.kind === "date" ? (
              <DateField
                granularity={field.kind === "month" ? "month" : "day"}
                hint={hint}
                label={label}
                onChange={(value) => onChange(field.key, value)}
                value={readText(value)}
              />
            ) : null}

            {field.kind === "tags" || field.kind === "bullets" ? (
              <StringListInput
                hint={hint}
                label={label}
                onChange={(value) => onChange(field.key, value)}
                placeholder={placeholder}
                value={readList(value)}
                variant={field.kind === "bullets" ? "line" : "comma"}
              />
            ) : null}

            {field.kind === "checkbox" ? (
              <Checkbox
                hint={hint}
                isChecked={value === true}
                label={label}
                onChange={(isChecked) => onChange(field.key, isChecked)}
              />
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

export default EntryFields;
