# Design and interaction

The app theme and the resume theme are separate choices. [Theme state](../apps/resume/src/context/ThemeContext.tsx) sets the app-wide theme. [The preview stage](../apps/resume/src/components/organisms/PreviewStage.tsx) sets the resume theme and applies its palette and font.

[Tokens](../apps/resume/src/styles/base/_tokens.scss) hold two sets. The `--ui-*` tokens style the builder. The `--color-*`, `--ink*`, `--border*` and `--fill*` tokens style the resume templates and the PDF. Spacing, type, radius, icon and motion values live in [variables](../apps/resume/src/styles/base/_variables.scss). Add component styles alongside their components in SCSS. Use the existing focus, spacing, and color values where they match. [Motion styles](../apps/resume/src/styles/base/_animations.scss) handle the reduced-motion preference.

The desktop editor and preview share the workspace. On narrow screens, [the mobile navigation](../apps/resume/src/components/organisms/MobileNav.tsx) switches between Content, Design, Export, and Preview. Check keyboard navigation, focus restoration, contrast, light and dark themes, and reduced motion when changing interaction. [The browser tests](../apps/resume/e2e) cover these flows.

## Builder direction

The builder shell (navbar, workspace, panels, dialogs) follows one direction, chosen in #77.

Three directions were considered:

1. **Quiet workspace** (chosen). A neutral grey scale, one teal accent, flat surfaces with thin borders, and the resume page as the only colourful object on screen. Editors such as Reactive Resume work this way: editable fields on one side, a rendered page on the other, and chrome that stays out of the way.
2. **Paper and ink.** Warm off-white surfaces with serif headings. Rejected because it competes with the resume templates, which already carry their own typography.
3. **Vivid.** Gradients and colourful panels, as in consumer design tools. Rejected because it pulls attention away from the resume, and tinted surfaces make AA contrast harder to keep.

Rules of the direction:

- The builder never takes colour from the resume palette. Only the template thumbnails in the Design tab preview it.
- The colour roles follow the Radix 12-step scale: canvas and surface backgrounds, component backgrounds (sunken, hover, active), three border strengths, muted and strong text, and an accent with its hover, subtle and on-accent pairs.
- Dark mode is not inverted light mode. Elevation comes from surface tone (canvas, then surface, then sunken and raised), never pure black. Shadows only add depth on top of that, and text is off-white.
- Surfaces are flat: no gradients. Hover changes the background, the pressed state removes the shadow, and focus shows a 2px `--ui-focus` outline.
- Every text pair passes WCAG 2.2 AA (4.5:1) and every control border and focus ring passes 3:1, in both themes. `e2e/theme.spec.ts` runs axe's contrast rule over the builder in light and dark.

Sources:

- [Radix Colors: understanding the scale](https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale) for the step roles.
- [Material Design: dark theme](https://m2.material.io/design/color/dark-theme) and [Apple HIG: dark mode](https://developer.apple.com/design/human-interface-guidelines/dark-mode) for elevation by surface tone and avoiding pure black.
- [Toptal: dark UI design](https://www.toptal.com/designers/ui/dark-ui-design) for softened text and the 4.5:1 floor.
- [Reactive Resume](https://docs.rxresu.me/) for an editor that keeps the page central and the chrome quiet.
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/) success criteria 1.4.3 (text contrast) and 1.4.11 (non-text contrast).
