# Agent instructions

## Mandatory coding standard

Read [CODING_GUIDELINES.md](./CODING_GUIDELINES.md) completely before editing
code. It is the canonical coding standard for this repository and applies to
every file in the change. Existing deviations are not precedent for new code.

This file holds the workflow rules. `CLAUDE.md` and
`.github/copilot-instructions.md` are thin adapters that point here; do not
copy rules into them.

## Repository layout

- `apps/resume/` is the React app. Run `pnpm` commands from the repository root.
- `apps/resume/src/components/` follows Atomic Design: `atoms`, `molecules`,
  `organisms`, and the resume `templates`.
- `apps/resume/src/data/` holds palettes, fonts, templates, and section metadata;
  `apps/resume/src/context/` owns the app theme, resume state, and persistence.
- [ARCHITECTURE.md](./ARCHITECTURE.md) maps the app and links to the maintenance guides in `docs/`.
  `apps/resume/src/pages/` contains the page that composes the editor and preview.
- `mine.json` at the root is your personal resume data. It is gitignored and
  never committed.

## Required verification

From the repository root, every change must pass:

```bash
pnpm lint && pnpm format:check && pnpm knip && pnpm test && pnpm build && pnpm audit && pnpm peers check && pnpm test:e2e
```

Install the browser for `pnpm test:e2e` with
`pnpm --filter resume exec playwright install chromium --only-shell`.

## Repository rules

- New UI follows the builder's own style in [docs/design.md](./docs/design.md) (flat
  surfaces, thin borders, one accent) unless the task says otherwise. A design
  borrowed from another project lends its layout, not its look.
- Use CSS custom properties defined in the shared tokens. Use PDF-compatible colors in the resume preview.

- Render resume sections with shared components in `apps/resume/src/components/resume/`. Templates arrange and style those sections.
- Add each resume data field to the type, validator, editor, and resume component in the same change.
- Every template shows an uploaded photo and no placeholder without one, follows
  the section icon switch, and stays readable in dark mode. The [template guide](./docs/templates.md#rules-for-the-page) has the details.
- Follow the guides for [templates](./docs/templates.md), [resume fields](./docs/data-model.md), and [locales](./docs/i18n.md).

- Never commit personal resume data, photos, or exported PDFs.

## Versioning and releases

`apps/resume/package.json` holds the version, and it is what triggers a release. When
CI passes on `main` and that version has no tag yet, the Release workflow tags
it, publishes the GitHub release with generated notes, and deploys the app to GitHub Pages at <https://resume.pivi.dev/>. Nobody
releases by hand, and nothing is committed back to `main`.

Every change that reaches `main` bumps the version in the same pull request,
following [Semantic Versioning](https://semver.org/):

| Bump  | When                                                                           | Commit type                                  |
| ----- | ------------------------------------------------------------------------------ | -------------------------------------------- |
| major | Breaking: removed or renamed behavior, config, API, or data users must migrate | `feat!:` or a `BREAKING CHANGE:` footer      |
| minor | A new user-visible feature                                                     | `feat:`                                      |
| patch | A fix, performance work, refactor, or dependency update                        | `fix:`, `perf:`, `refactor:`, `chore(deps):` |
| none  | Docs, tests, CI, or agent configuration only                                   | `docs:`, `test:`, `ci:`, `chore:`            |

- Compare against the last tag (`git describe --tags --abbrev=0`) and pick
  the highest bump the change needs. Bump once per pull request.
- The About section of the settings dialog shows the version and links to its
  release, the repository, and the author page.
- Never create tags, GitHub releases, or changelog entries yourself.
- The pull request title is the release note. The "Version bump" check fails
  when code changes without a bump, unless the title type is `docs`, `test`,
  `ci`, `style`, `build`, or `chore` (but not `chore(deps)`).

## Commits and pull requests

- Use [Conventional Commits](https://www.conventionalcommits.org/). Name
  branches `<type>/<short-description>`.
- The repository owner is the only author. Never add `Co-Authored-By`
  trailers, "Generated with" lines, or any other attribution to commits or pull
  requests.
- Do not bypass git hooks or CI checks.

## Security

Dependabot alerts and security updates are on. To triage and fix them, use the
`fix-vulnerabilities` skill in `.claude/skills/fix-vulnerabilities/`.
