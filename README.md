<div align="center">
  <img alt="Resume Builder banner" src="./logos/readme-banner.png" width="100%">
</div>

# [Resume Builder](https://resume.pivi.dev/)

A resume builder that runs in the browser, built with React and TypeScript. You
fill in a guided form next to a live A4 preview, pick one of 45 templates, a
palette and a font, and download a multi-page PDF. Nothing is uploaded: the
resume stays in your browser.

![React](https://img.shields.io/badge/react-%2320232a.svg?style=for-the-badge&logo=react&logoColor=%2361DAFB) ![TypeScript](https://img.shields.io/badge/typescript-%23007ACC.svg?style=for-the-badge&logo=typescript&logoColor=white) ![Vite](https://img.shields.io/badge/vite-%23646CFF.svg?style=for-the-badge&logo=vite&logoColor=white) ![i18next](https://img.shields.io/badge/i18next-26A69A.svg?style=for-the-badge&logo=i18next&logoColor=white) ![Lucide](https://img.shields.io/badge/lucide-F56565.svg?style=for-the-badge&logo=lucide&logoColor=white) ![Sass](https://img.shields.io/badge/sass-CC6699.svg?style=for-the-badge&logo=sass&logoColor=white) ![Vitest](https://img.shields.io/badge/vitest-6E9F18.svg?style=for-the-badge&logo=vitest&logoColor=white) ![Playwright](https://img.shields.io/badge/playwright-2EAD33.svg?style=for-the-badge&logo=playwright&logoColor=white) ![ESLint](https://img.shields.io/badge/eslint-4B3263.svg?style=for-the-badge&logo=eslint&logoColor=white) ![Prettier](https://img.shields.io/badge/prettier-F7B93E.svg?style=for-the-badge&logo=prettier&logoColor=black) ![Knip](https://img.shields.io/badge/knip-F56E0F.svg?style=for-the-badge) ![Husky](https://img.shields.io/badge/husky-42B983.svg?style=for-the-badge) ![pnpm](https://img.shields.io/badge/pnpm-%23F69220.svg?style=for-the-badge&logo=pnpm&logoColor=white) ![Node.js](https://img.shields.io/badge/node.js-6DA55F.svg?style=for-the-badge&logo=node.js&logoColor=white) ![GitHub Actions](https://img.shields.io/badge/github_actions-2088FF.svg?style=for-the-badge&logo=githubactions&logoColor=white) ![GitHub Pages](https://img.shields.io/badge/github_pages-222222.svg?style=for-the-badge&logo=github&logoColor=white) ![AI-generated](https://img.shields.io/badge/ai--generated-FF69B4.svg?style=for-the-badge)

The app runs at <https://resume.pivi.dev/>. It opens with a filled-in example
you can edit, or a blank resume.

## Tech Stack

- **App**: React 19 and TypeScript, built with Vite.
- **Styling**: SCSS with shared tokens and mixins, and 50 fonts from
  Fontsource bundled with the app.
- **Internationalization**: i18next and react-i18next, with English and Italian
  interfaces.
- **PDF export**: the browser's own print to PDF, with a print stylesheet for A4 pages.
- **Photos**: react-avatar-editor for cropping and positioning.
- **Color picker**: react-colorful, styled with the app tokens.
- **Date picker**: Ark UI.
- **Notifications**: Sonner.
- **Icons**: Lucide.
- **Quality**: Vitest, Playwright, ESLint, Prettier, Knip, TypeScript, and
  Husky with lint-staged.
- **Hosting**: GitHub Pages, deployed by GitHub Actions.

## Features

### Getting started

- A start screen: edit a filled-in example, start blank, or open a backup file.
- Short guide hints sit in the section they belong to (name and job title,
  contact details, experience, education, skills, style, download), with a
  compact count of what is done. Fill them in any order, and dismiss the guide
  once you know your way around; the app remembers.
- Every field has a hint under its label and an example in the box, written in
  plain language.
- Empty sections say what to add next.

### Editing

- Inline editing with no save button. Every change shows in the preview as you
  type and is saved in the browser's `localStorage`.
- Sections for experience, education, skills, languages, projects,
  certifications, licences and permits, awards, publications, courses,
  volunteering, interests, references, and your own sections.
- Personal details for jobs that ask for them, such as driving licence, work
  authorization, shift and travel availability, and notice period.
- Fields that need room get a full row, with their hint below, and dates sit
  side by side only when there is space.
- A calendar for dates, with month and year grids, formatted for each language,
  and an "I am still here" switch.
- A bullet list of results for each role, project, or qualification.
- Photo upload with cropping and positioning. Every template shows an uploaded
  photo and none shows a placeholder without one. The photo is stored inside the
  resume, so the PDF export never depends on another server.

### Design

- 31 templates on six page structures, filterable by ATS-friendly, one or two
  columns, creative, and formal. Each one has its own fonts and suggested
  palettes.
- 14 experimental Bold templates, such as Neo-brutalist, Bauhaus, Blueprint, and
  Risograph, for printed or portfolio use. They are not ATS-friendly.
- 55 palettes in classic and bold groups, each shown as three round color dots.
  You can also pick your own colors with a color picker or a hex code, save
  them as named palettes, and reuse them with any template. The color editor
  shows only the colors the chosen template uses, and warns when text would be
  hard to read.
- A search box filters templates, palettes and fonts together, without changing
  your choices.
- 50 fonts bundled with the app and loaded on demand, with no request to a
  font service. One font can replace a template's pairing.
- Icons before section titles, switched on or off for any template.
- Dark mode for the app and, separately, for the resume.

### Export and languages

- A multi-page PDF with real, selectable text that applicant tracking systems
  can read. Pages break between entries, never through them.
- Links stay clickable in the PDF.
- The interface is in English and Italian, and each language keeps its own
  version of the resume.
- Open, Save and Blank file actions in the Export tab. Save a backup file at any
  time and open it later, here or on another computer, or drop one on the page;
  the app asks before it replaces the current resume. Saved palettes travel
  with it.
- To try a non-technical resume, download the
  [hospitality example](./examples/hospitality.json) and open it as a backup
  file.

### Accessibility

- Keyboard navigation, native disclosure widgets, labels and hints read by
  screen readers, visible focus, and reduced motion when the system asks for it.
- Resume text meets WCAG AA contrast in every template and suggested palette.

## Screenshots

![The editor with the guide, the content form and the live preview](./docs/screenshots/editor.jpg)

![The Design tab with the palettes](./docs/screenshots/design.jpg)

![Eight of the 45 templates: Modern, Editorial, Creative, Timeline, Bauhaus, Neo-brutalist, Blueprint and Risograph](./docs/screenshots/templates.jpg)

## How it works

```mermaid
flowchart LR
    Form["Guided form"] --> State["Resume state"]
    State --> Storage["localStorage"]
    State --> Preview["Live A4 preview"]
    Preview --> PDF["PDF in the browser"]
    State <--> Backup["Backup file (JSON)"]
```

1. The form edits one resume per language. Every change updates the preview and
   is saved in the browser a moment later.
2. The preview renders the chosen template with the shared resume sections.
3. **Download PDF** opens the browser's print dialog, where "Save as PDF"
   writes the resume on A4 pages. No server sees the resume.
4. A backup file holds the whole resume and your saved palettes. The app checks
   every file it opens before using it.

## Getting Started

You need [Node.js](https://nodejs.org/) 24 (set in [`.nvmrc`](./.nvmrc), which CI reads) and [pnpm](https://pnpm.io/) 12.29.0, the version pinned in `package.json`. Every `pnpm` command runs from the repository root.

```bash
git clone https://github.com/thisispivi/Resume.git
cd Resume
pnpm install --frozen-lockfile
pnpm dev
```

The development server listens on localhost by default. Run `pnpm dev:lan` from the repository root when testing on a phone on your local network.

To build and preview the production version:

```bash
pnpm build
pnpm preview
```

`mine.json` at the repository root holds the owner's personal resume data. It is gitignored and never committed.

## Development checks

Install the Chromium browser used by the end-to-end tests, then run the checks from the repository root.

```bash
pnpm --filter resume exec playwright install chromium --only-shell
pnpm lint && pnpm format:check && pnpm knip && pnpm test && pnpm build && pnpm audit && pnpm peers check && pnpm test:e2e
```

| Script              | Description                         |
| ------------------- | ----------------------------------- |
| `pnpm dev`          | Start development server            |
| `pnpm build`        | Type-check and build for production |
| `pnpm preview`      | Preview production build            |
| `pnpm dev:lan`      | Start the server on the local network |
| `pnpm lint`         | Run ESLint                          |
| `pnpm lint:fix`     | Run ESLint with auto-fix            |
| `pnpm format`       | Format code with Prettier           |
| `pnpm format:check` | Verify formatting without writing   |
| `pnpm knip`         | Find unused files and dependencies  |
| `pnpm audit`        | Audit dependencies for known issues |
| `pnpm peers check`  | Check peer dependencies             |
| `pnpm test`         | Run the Vitest unit tests           |
| `pnpm test:e2e`     | Run the Playwright browser tests    |

### Continuous integration

When enabled, `.github/workflows/ci.yml` runs on pushes to `main`, on pull requests, and on demand. It audits dependencies and checks peer dependencies, formatting, lint, unused code, unit tests, the production build, and the Chromium browser tests.

`.github/dependabot.yml` opens grouped dependency PRs every week, and every month for the actions themselves, and CI has to pass on each one. TypeScript 7 is held back on purpose: `typescript-eslint` [does not support the TS 7 compiler yet](https://github.com/typescript-eslint/typescript-eslint/issues/10940). `tsc` passes, but `pnpm lint` refuses to run.

## Deployment

Deployment is automatic. When a new version reaches `main` and CI passes, the Release workflow builds `apps/resume/` and deploys it to GitHub Pages at <https://resume.pivi.dev/>. There is no manual deploy command.

## Resume data format

A backup file is a JSON object keyed by language. Only `name`, `jobTitle`, and
`contact` are required. Every other field and section is optional, and unknown
keys are ignored.

```json
{
  "en-US": {
    "name": "Jane Doe",
    "jobTitle": "Full-Stack Developer",
    "contact": [{ "type": "email", "value": "jane.doe@example.com" }],
    "experience": [
      {
        "position": "Senior Developer",
        "company": "Acme Corp.",
        "location": "Berlin, Germany",
        "employmentType": "Full-time",
        "startDate": "2022-01",
        "isCurrent": true,
        "description": "One or two sentences framing the role.",
        "highlights": ["A quantified achievement."],
        "technologies": ["React", "TypeScript"]
      }
    ]
  }
}
```

Dates are stored as `YYYY-MM` or `YYYY` and formatted for the resume's
language. Anything else is shown as written, so free text like
`"Summer 2019"` survives. Set `isCurrent` instead of an `endDate` for ongoing
entries. Saved palettes go in a `_palettes` key; keys that start with `_` are
skipped as resume data, so older versions still open the file.

**Export → Advanced: backup files → Blank file to fill in by hand** downloads an
annotated file with every supported field. Files from earlier versions still
open: the old `duration` string is split into `startDate` and `endDate`, and
the old fixed contact object becomes a list of contacts.

## Versioning and releases

Releases are automatic and follow [Semantic Versioning](https://semver.org/).
Every pull request that changes code bumps the version in `apps/resume/package.json`, as
[AGENTS.md](./AGENTS.md#versioning-and-releases) describes. When CI passes on
`main`, the Release workflow tags the new version, publishes the
[GitHub release](https://github.com/thisispivi/Resume/releases), and deploys the app to GitHub Pages.
Dependabot alerts and security updates are on, and the `fix-vulnerabilities` skill
triages them.

## Documentation

| Document                                    | Covers                                                                   |
| ------------------------------------------- | ------------------------------------------------------------------------ |
| [AGENTS.md](./AGENTS.md)                    | Workflow, quality gate, versioning, and commit rules                     |
| [Coding guidelines](./CODING_GUIDELINES.md) | The coding standard for components, TypeScript, and SCSS                 |
| [Architecture](./ARCHITECTURE.md)           | The app structure and guides for changing templates, fields, and locales |
| [First-time use](./docs/ux.md)              | The guide, field help, and plain-language rules                          |
| [App README](./apps/resume/README.md)       | Short setup notes for the React app in `apps/resume/`                    |

## Project Structure

```text
.
├── apps/
│   └── resume/                  # The React app
│       ├── e2e/                 # Playwright browser tests
│       ├── public/
│       └── src/
│           ├── assets/          # Icons and the bundled example resume
│           ├── components/
│           │   ├── atoms/       # Inputs, buttons, disclosure sections, …
│           │   ├── molecules/   # Entry lists, guide, palette and template pickers, …
│           │   ├── organisms/   # Navbar, workspace panels, preview stage
│           │   ├── resume/      # Shared resume sections
│           │   └── templates/   # Template engine and one stylesheet per template
│           ├── context/         # Resume state, storage, and app theme
│           ├── data/            # Templates, palettes, fonts, sections, guide steps
│           ├── i18n/            # English and Italian
│           ├── pages/           # The builder page
│           ├── styles/          # Tokens, variables, and mixins
│           └── utils/           # Dates, PDF export, colors, validation
├── docs/                        # Maintenance guides and screenshots
├── examples/                    # Importable example resumes
├── logos/                       # Logo and README banner
└── mine.json                    # The owner's resume data (gitignored)
```

## Credits

- Made by [Andrea Piras (Pivi)](https://linktree.pivi.dev/) · [GitHub](https://github.com/thisispivi)
- Icons are from [Lucide](https://lucide.dev), licensed under the
  [ISC License](https://lucide.dev/license).
- Flags are from [circle-flags](https://github.com/HatScripts/circle-flags)
  (MIT).
- Fonts are bundled from [Fontsource](https://fontsource.org) under the
  [SIL Open Font License 1.1](https://openfontlicense.org/) or Apache 2.0, so
  no visitor contacts a font service.
- Photo cropping uses
  [react-avatar-editor](https://github.com/mosch/react-avatar-editor) (MIT).
- Built with [React](https://react.dev) and [i18next](https://www.i18next.com)
  (MIT).
- The full licence texts are in [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md),
  and the app lists the same credits under **Settings → About**.

## License

[MIT](./LICENSE)
