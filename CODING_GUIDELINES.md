# Coding Guidelines

The canonical standard for every change, by a person or an agent. `AGENTS.md`
holds the workflow and the quality gate; this file holds how the code is
written. Existing deviations are not precedent.

## Principles

- Prefer the least code that fully solves the task: platform features first,
  then an installed dependency, then new code. No speculative options.
- Comments explain why, never what.
- Every visible string goes through i18n, in English and Italian together.
- Accessible by default: semantic elements, labels on icon-only controls,
  visible focus, `rel="noopener noreferrer"` on external links, and motion
  that respects `prefers-reduced-motion`.

## Components

- Function components in `PascalCase.tsx`, with their styles in a sibling
  `PascalCase.scss`. One component per file.
- Atoms hold no resume data; organisms own a workspace panel; templates render
  a complete resume from the shared data model.
- Props are typed with an `interface` next to the component. JSX props are
  sorted (ESLint enforces it).
- Keep state in `src/context/`; components receive data and callbacks.

## Interaction

- Give each input the type that fits its value, so touch keyboards and autofill
  help. Dates use the `DateField` atom, never a native or free-form input, and
  imported text that is not a stored date stays editable as written.
- Confirm a finished action with a `sonner` toast when nothing else on screen
  shows it. Errors that need action stay inline, next to what caused them.
- Every tab navigates with the same section chips. Phones show the picked
  section without an accordion around it, and tooltips open by touch.
- Check each change in light and dark, at phone width and with the keyboard.

## Data and trust boundaries

- Normalize imported and locally stored resume data through the shared validator at the boundary. Preserve compatibility with previously exported documents.
- Keep resume data, photos, and PDF generation in the browser. Consult the [data model](./docs/data-model.md) and [PDF export guide](./docs/pdf-export.md) when changing either path.

## TypeScript

- Strict mode. No `any` and no casts on external data: validate imported JSON
  before it enters the resume state.
- Import through the `@/` alias, never long relative paths.
- Export functions as `function` declarations, like the components. Local
  helpers and callbacks may be arrow functions (ESLint enforces the exports).

## Styles

- Use SCSS with BEM class names and use color tokens from `src/styles/`.
- In resume templates, color text and rules drawn on the page with the `*-ink`
  tokens (`--primary-ink`, `--secondary-ink`, `--accent-ink`). Raw palette colors
  are for fills: a dark primary disappears on a dark resume.
- Use the existing spacing and font-size tokens when the value matches. Resume
  templates retain fixed pixel dimensions to preserve the printed page layout.

## Tooling

ESLint, Prettier, TypeScript, and Knip enforce most of this.

## Testing

- Use Vitest for parsing and formatting, and Playwright for editing, preview, export, and accessibility behavior.
- Run the repository checks in [AGENTS.md](./AGENTS.md) from the root. When changing a template or visible field, exercise both sparse and populated data in the preview and downloadable PDF.
