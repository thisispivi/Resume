# Resume data and field changes

A JSON resume is a `ResumeDataMap` keyed by locale. [The validator](../apps/resume/src/utils/validateResumeData.ts) checks locale keys, normalizes known fields, and skips top-level annotation keys beginning with `_`. The JSON export uses one of them, `_palettes`, for the user's saved palettes; [the palette reader](../apps/resume/src/utils/validatePalettes.ts) checks it on import and in local storage, so older app versions still import the file. It also reads older fixed-object contacts and legacy date ranges. [The hospitality example](../examples/hospitality.json) is a complete importable fixture.

1. Add the field to [types.ts](../apps/resume/src/types.ts) and wire it into the relevant section reader in the validator. Keep additions optional so existing documents load.
2. Add the editor entry in [resumeSections.ts](../apps/resume/src/data/resumeSections.ts), with its label in both [locale dictionaries](../apps/resume/src/i18n/locales), plus a hint and an example under `help.<section>.<field>` ([field help](./ux.md#help-on-every-field)).
3. Render the field in its [shared resume section](../apps/resume/src/components/resume). Update the preview's empty-section handling if needed.
4. Update `buildResumeTemplate` in [resume.ts](../apps/resume/src/utils/resume.ts) with an example. [The data shape test](../apps/resume/src/utils/dataShape.test.ts) fails until the validator keeps the example and the blank file shows every editor field. Check the [validator tests](../apps/resume/src/utils/validateResumeData.test.ts) and [template tests](../apps/resume/e2e/templates.spec.ts) for import compatibility and rendering.

Month fields are stored as `YYYY-MM` and the birth date as `YYYY-MM-DD`; both use
the date picker and are printed in the resume's language. Any other text is kept,
edited as plain text and printed as written, so imported documents lose nothing.

The storage adapter keeps the `resume-builder-state-v3` key and its legacy serialized names for the active resume locale and dark-resume preference. Preserve these names when editing the state shape. [Storage adapter](../apps/resume/src/context/resumeBuilderStorage.ts)
