# Add a resume template

1. Add the template identifier to `TemplateId` in [types.ts](../apps/resume/src/types.ts). Register its gallery layout in [templates.ts](../apps/resume/src/data/templates.ts) and renderer in [ResumePreview.tsx](../apps/resume/src/components/organisms/ResumePreview.tsx).
2. Add the component and its SCSS under [components/templates](../apps/resume/src/components/templates). Reuse [shared resume sections](../apps/resume/src/components/resume), including `ResumeExtraSections` for sections that flow after the main layout.
3. Translate the gallery label in the [locale dictionaries](../apps/resume/src/i18n/locales). Check the layout against [the design tokens](design.md) and [PDF export constraints](pdf-export.md).
4. Exercise a sparse resume and a populated multilingual resume at desktop and mobile widths. Verify light and dark resume modes, all optional fields, and a real PDF download with a clickable link. Keep [the all-template browser test](../apps/resume/e2e/templates.spec.ts) in sync with the gallery count.

Saved template IDs are persisted in local storage. Include a migration plan whenever removing or renaming an existing ID.
