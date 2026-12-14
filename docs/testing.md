# Testing

Unit tests (Vitest) cover parsing, validation, and formatting. Browser tests
(Playwright, `apps/resume/e2e/`) cover every control of the builder. When you
add a control, add it to this table and to the spec that owns its screen.

## Controls and the specs that cover them

| Screen       | Controls                                                                                       | Spec                                                         |
| ------------ | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| Start dialog | Edit the example, Start blank, Open a backup file, Close                                       | `guide`, `resume-data-protection`, `resume-import`, `motion` |
| Navbar       | Settings, Download PDF                                                                         | `controls`, `settings`, `pdf-export`                         |
| Settings     | App language, Dark mode, About links, Close                                                    | `settings`, `accessibility`, `controls`                      |
| Guide        | Next step button, All steps, each step                                                         | `guide`                                                      |
| Workspace    | Content, Design and Export tabs; mobile Preview and tab bar                                    | `workspace`, `accessibility`, `controls`                     |
| Content      | Basics fields, photo upload, position, zoom, save and remove                                   | `controls`, `photo-privacy`                                  |
| Content      | Add, fill, move, remove and undo in every list section; references on request                  | `controls`, `resume-data-protection`                         |
| Content      | Contact type, value and label; personal details; interests; custom sections and their entries  | `controls`, `resume-links`, `templates`                      |
| Design       | Template filters and cards, palette swatches, custom colors, saved palettes, font, dark resume | `controls`, `templates`, `palette`, `preview-readability`    |
| Export       | Resume language, add and remove a language, backup save and open, blank file, start over       | `controls`, `resume-import`, `resume-data-protection`        |
| Preview      | Zoom in and out, page count                                                                    | `controls`, `preview-readability`, `pdf-export`              |

`controls.spec.ts` also runs the navbar, settings, zoom, and export at desktop
width in the light theme and at mobile width in the dark theme. It renders
and exports every template and every palette at least once.

## Manual checks

Before a release that changes the editor, walk the builder with the keyboard
only: every control is reachable with Tab, the workspace tabs move with the
arrow keys, dialogs keep focus inside and return it on close, and every
focused element shows a focus ring. `accessibility.spec.ts` runs axe on the
tabs and dialogs.
