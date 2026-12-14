import { describe, expect, it } from "vitest";
import {
  CUSTOM_ENTRY_FIELDS,
  LIST_SECTIONS,
  LIST_SECTION_IDS,
  PERSONAL_DETAIL_FIELDS,
} from "@/data/resumeSections";
import { buildResumeTemplate } from "@/utils/resume";
import { validateResumeDataMap } from "@/utils/validateResumeData";

// The data shape is written in the types, the validator, the editor fields and
// the blank file; these tests fail when one of them gains a field the others lack.

/** Every key path holding a value, array items collapsed to `[]`; `_` keys are notes. */
function keyPaths(value: unknown, prefix = ""): string[] {
  if (Array.isArray(value)) return value.flatMap((item) => keyPaths(item, `${prefix}[]`));
  if (typeof value !== "object" || value === null) return [prefix];
  return Object.entries(value).flatMap(([key, item]) =>
    key.startsWith("_") || item === undefined
      ? []
      : keyPaths(item, prefix ? `${prefix}.${key}` : key),
  );
}

const template = buildResumeTemplate()["en-US"];
const templatePaths = new Set(keyPaths(template));

describe("resume data shape", () => {
  it("keeps every field of the blank file through the validator", () => {
    const validated = validateResumeDataMap(buildResumeTemplate()).data?.["en-US"];
    // The blank file leaves the photo empty, which the validator drops on purpose.
    const expected = [...templatePaths].filter((path) => path !== "photo").sort();
    expect([...new Set(keyPaths(validated))].sort()).toEqual(expected);
  });

  it("lists every editor field in the blank file", () => {
    const editorPaths = [
      ...LIST_SECTION_IDS.flatMap((id) =>
        LIST_SECTIONS[id].fields.map((field) => `${id}[].${field.key}`),
      ),
      ...CUSTOM_ENTRY_FIELDS.map((field) => `customSections[].entries[].${field.key}`),
      ...PERSONAL_DETAIL_FIELDS.map((field) => `personalDetails.${field.key}`),
    ];
    const missing = editorPaths.filter(
      (path) =>
        ![...templatePaths].some((known) => known === path || known.startsWith(`${path}[]`)),
    );
    expect(missing).toEqual([]);
  });
});
