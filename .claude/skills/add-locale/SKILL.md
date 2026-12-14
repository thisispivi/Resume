---
name: add-locale
description: Add or review a Resume language when a locale code and translations are available.
---

# Add a locale

Follow [the localization guide](../../../docs/i18n.md) for dictionary coverage, registration, and the locale picker. Review translations in the editor and resume separately.

Check JSON import, date formatting, language persistence, and one PDF export. Run `pnpm --filter resume exec playwright test e2e/accessibility.spec.ts e2e/resume-import.spec.ts` from the root, then use the project check skill.
