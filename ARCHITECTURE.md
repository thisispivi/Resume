# Resume architecture

Resume is a React and TypeScript application built with Vite. GitHub Pages serves the static build. Resume data is edited, validated, stored, and exported in the browser.

## Application flow

- [The builder page](apps/resume/src/pages/ResumeBuilderPage.tsx) composes the editor, workspace tabs, and preview.
- [The builder hook](apps/resume/src/context/useResumeBuilder.ts) combines three hooks and hands each panel its props: [resume documents](apps/resume/src/context/useResumeDocuments.ts) own the resume in each language, the start dialog and opening backups; [resume style](apps/resume/src/context/useResumeStyle.ts) owns template, palettes, fonts and dark mode; [persistence](apps/resume/src/context/usePersistence.ts) owns autosave. [The storage adapter](apps/resume/src/context/resumeBuilderStorage.ts) owns the local storage format and legacy keys.
- [The data model](apps/resume/src/types.ts) and [editor field definitions](apps/resume/src/data/resumeSections.ts) describe the resume. [The validator](apps/resume/src/utils/validateResumeData.ts) handles JSON at import and when restoring saved state.
- [The preview](apps/resume/src/components/organisms/ResumePreview.tsx) filters empty sections and renders the selected layout. Layouts compose [shared resume sections](apps/resume/src/components/resume).
- [The PDF export](apps/resume/src/utils/print.ts) prints the preview with [the print stylesheet](apps/resume/src/styles/base/_print.scss); the browser's "Save as PDF" writes it.

The [CI workflow](.github/workflows/ci.yml) verifies pull requests and pushes to `main` when enabled. The [release workflow](.github/workflows/release.yml) publishes each new app version after successful CI on `main`, then deploys `apps/resume/dist` to GitHub Pages.

## Maintenance guides

- [Design tokens and interaction](docs/design.md)
- [Add a resume template](docs/templates.md)
- [Add a resume field or section](docs/data-model.md)
- [Add a locale](docs/i18n.md)
- [PDF export](docs/pdf-export.md)
- [First-time use and field help](docs/ux.md)
- [Testing and the control inventory](docs/testing.md)
