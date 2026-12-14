---
name: add-template
description: Add or review a Resume template when a layout specification is available or a gallery template needs wiring.
---

# Add a resume template

Use the [template guide](../../../docs/templates.md) to register the identifier and definition, the localized name and description, and the template's stylesheet in `themes/`. The engine renders every template, so never add a template component. Follow [the design guide](../../../docs/design.md) for the layout specification and [the PDF export guide](../../../docs/pdf-export.md) for A4 sizing and links.

Verify populated and sparse resumes in the preview and downloadable PDF. Run `pnpm --filter resume exec playwright test e2e/templates.spec.ts e2e/pdf-export.spec.ts` from the root, then use the project check skill.
