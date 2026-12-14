# Design and interaction

The app theme and the resume theme are separate choices. [Theme state](../apps/resume/src/context/ThemeContext.tsx) sets the app-wide theme. [The preview stage](../apps/resume/src/components/organisms/PreviewStage.tsx) sets the resume theme and applies its palette and font.

[Tokens](../apps/resume/src/styles/base/_tokens.scss) define shared colors, spacing, typography, and interaction values. Add component styles alongside their components in SCSS. Use the existing focus, spacing, and color values where they match. [Motion styles](../apps/resume/src/styles/base/_animations.scss) handle the reduced-motion preference.

The desktop editor and preview share the workspace. On narrow screens, [the mobile navigation](../apps/resume/src/components/organisms/MobileNav.tsx) switches between Content, Design, Export, and Preview. Check keyboard navigation, focus restoration, contrast, light and dark themes, and reduced motion when changing interaction. [The browser tests](../apps/resume/e2e) cover these flows.
