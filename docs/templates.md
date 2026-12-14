# Resume templates

Every template is rendered by one engine,
[ResumeTemplate.tsx](../apps/resume/src/components/templates/ResumeTemplate.tsx). A
template is data plus one stylesheet:

- Its definition in [templates.ts](../apps/resume/src/data/templates.ts) sets the
  page structure (`layout`), gallery tags, the heading and body fonts, the
  suggested palettes, and how skills are listed.
- Its partial in [themes](../apps/resume/src/components/templates/themes) styles
  the page root `.tpl--<id>`. It overrides only what the template changes.

The engine places the shared [resume sections](../apps/resume/src/components/resume)
and sets `--font-heading` and `--font-body` on the page. Templates never render
sections by hand, so a new resume field reaches every template at once.

## Page structures

| Layout          | Header                        | Side column                                           |
| --------------- | ----------------------------- | ----------------------------------------------------- |
| `single`        | Identity and inline contacts  | None                                                  |
| `gutter`        | Identity and inline contacts  | None; section names sit in a left margin              |
| `sidebar-left`  | None; identity opens the side | Contact, details, skills, languages                   |
| `sidebar-right` | Identity                      | Contact, details, skills, languages, certifications   |
| `banner`        | A primary band with contacts  | Details, skills, languages, certifications            |
| `columns`       | Identity and inline contacts  | Education, skills, languages, certifications, details |

The main column reads before a right-hand column in the DOM, so screen readers and
parsers meet the experience first. A left sidebar comes first.

## Add a template

1. Add the identifier to `TemplateId` in [types.ts](../apps/resume/src/types.ts)
   and its definition to `TEMPLATE_OPTIONS`. Pick fonts from
   [fonts.ts](../apps/resume/src/data/fonts.ts) and two to four palette ids from
   [palettes.ts](../apps/resume/src/data/palettes.ts). Experimental styles get
   `group: "bold"`.
2. Add `themes/_<id>.scss` and register it in `themes/_index.scss`. Use the resume
   tokens (`--color-*`, `--ink*`, `--border*`, `--fill*`) so light and dark resume
   modes and every palette keep working. To paint a block in the primary color,
   include the `on-primary` mixin from `templates/_mixins.scss`; it swaps the ink
   tokens to white.
3. Add the name and a one-line description under `templateNames` and
   `templateDescriptions` in both [locale dictionaries](../apps/resume/src/i18n/locales).
4. Raise the count in [the all-template test](../apps/resume/e2e/templates.spec.ts).
   Check a sparse and a populated resume, both resume modes, and a real PDF.

Saved template ids live in local storage. Never remove or rename one without a
migration.

## Rules for the page

- **PDF capture.** Export goes through html2canvas. Avoid `clip-path`,
  `mix-blend-mode`, `filter`, CSS columns and text in `writing-mode`. Use
  `color-mix()` only in background, border and shadow colors; the exporter converts those.
  html2canvas also has these limits:
  - Box shadows export only on square, untransformed boxes. On a rounded or
    rotated element the exporter drops them, so draw rings with a `double`
    border and offset shadows on straight boxes.
  - A repeated `radial-gradient` paints once, and gradient positions with
    `calc()` or four values land in the wrong place. Draw shapes with
    absolutely positioned pseudo-elements, and dot patterns with the
    `halftone` mixin in `_mixins.scss`.
  - A template with a full-page background pattern sets `--pdf-fill-period` to
    the pattern's tile size, so page margins continue the pattern.
- **Text.** Body text stays on `--ink*` tokens so it meets WCAG AA in every
  palette. Secondary and accent text uses `--secondary-ink` and `--accent-ink`,
  which the builder darkens or lightens per palette until they reach 5:1. Raw
  palette colors are for rules, shapes and display text.
- **Fonts.** Display-only faces (single-weight fonts such as Bangers or VT323) are
  for names and headings. Keep entry titles and body text in a legible face.
- **Decoration.** Pseudo-element content holds symbols only, never words, because
  it skips translation.

## ATS guidance

Tag a template `ats` only if it keeps one column, standard section names, plain
text contacts and no text in shapes or images. That follows the advice from
[Jobscan](https://www.jobscan.co/blog/20-ats-friendly-resume-templates/) and
university career offices. Two-column and Bold templates are meant for printed copies, portfolios and
direct contact.

## References

The Swiss, Ledger and Linear templates follow the International Typographic Style
([overview](https://en.wikipedia.org/wiki/International_Typographic_Style),
[Smashing Magazine](https://www.smashingmagazine.com/2009/07/lessons-from-swiss-style-graphic-design/)).
Harvard and Academic follow career-office CV formats. The Bold group borrows from
neo-brutalism, the Bauhaus, the Memphis Group, Art Deco, risograph printing, comic
lettering, zines, terminals, blueprints, receipts and boarding passes.
