import { describe, expect, it } from "vitest";
import enUS from "@/i18n/locales/en-US.json";
import itIT from "@/i18n/locales/it-IT.json";
import {
  CUSTOM_ENTRY_FIELDS,
  LIST_SECTION_IDS,
  LIST_SECTIONS,
  PERSONAL_DETAIL_FIELDS,
} from "@/data/resumeSections";
import type { FieldDef } from "@/data/resumeSections";

type Help = Record<string, Record<string, { hint?: string; example?: string }> | undefined>;

// Fields drawn by hand in the content panel rather than from a FieldDef list.
const PANEL_FIELDS: [string, FieldDef[]][] = [
  [
    "basics",
    [
      { key: "name", kind: "text", labelKey: "" },
      { key: "jobTitle", kind: "text", labelKey: "" },
      { key: "summary", kind: "textarea", labelKey: "" },
      { key: "photo", kind: "checkbox", labelKey: "" },
    ],
  ],
  [
    "contact",
    [
      { key: "type", kind: "checkbox", labelKey: "" },
      { key: "value", kind: "text", labelKey: "" },
      { key: "label", kind: "text", labelKey: "" },
    ],
  ],
  ["interests", [{ key: "items", kind: "tags", labelKey: "" }]],
  ["customSection", [{ key: "title", kind: "text", labelKey: "" }]],
];

const SCOPES: [string, FieldDef[]][] = [
  ...LIST_SECTION_IDS.map((id): [string, FieldDef[]] => [id, LIST_SECTIONS[id].fields]),
  ["details", PERSONAL_DETAIL_FIELDS],
  ["custom", CUSTOM_ENTRY_FIELDS],
  ...PANEL_FIELDS,
];

// Month pickers, checkboxes and pickers have no text box to show an example in.
const TAKES_EXAMPLE = new Set(["text", "url", "textarea", "tags", "bullets"]);

describe.each([
  ["en-US", enUS.help as Help],
  ["it-IT", itIT.help as Help],
])("field help in %s", (_locale, help) => {
  it.each(SCOPES)("covers every %s field", (scope, fields) => {
    for (const field of fields) {
      const entry = { ...help.common?.[field.key], ...help[scope]?.[field.key] };
      expect(entry.hint, `${scope}.${field.key} hint`).toBeTruthy();
      if (TAKES_EXAMPLE.has(field.kind)) {
        expect(entry.example, `${scope}.${field.key} example`).toBeTruthy();
      }
    }
  });
});
