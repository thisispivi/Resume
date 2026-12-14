---
name: add-resume-field
description: Add or review a new resume field or section across the types, editor, JSON import, preview, and PDF.
---

# Add a resume field

Follow [the data model guide](../../../docs/data-model.md). Add the field to the type, import reader, editor, shared renderer, translations, and starter JSON in the same change.

Verify the field in new and legacy JSON, including absent values. Run `pnpm test` and `pnpm --filter resume exec playwright test e2e/templates.spec.ts` from the root, then use the project check skill.
