# First-time use

The builder must work for someone who has never written a resume and is not used to web apps. These are the patterns it follows, and why.

## A clear start

The start dialog offers three choices: edit a filled-in example, start blank, or open a backup file. Each choice says in one line what happens next. Starting from an example shows what a finished resume looks like; starting blank keeps it short for people who know what they want.

## A guided order you can leave

The guide steps (name and job title, contact details, experience, education, skills, style, download) sit in the Content, Design and Export sections they belong to, each with one line saying what to do there, and a compact count shows how many are done. A step can be filled in at any time, and dismissing the guide is remembered in this browser. This follows the wizard guidance from Nielsen Norman Group: show progress and the next action, but let people move freely when the steps do not depend on each other ([Wizards: definition and design recommendations](https://www.nngroup.com/articles/wizards/)). The guide does not lock the editor into pages, because people fill in resumes in their own order and come back to edit.

A step counts as done only when it has real content. Style is done once the Design tab has been opened, and download once a PDF has been saved in this session.

## Finding your way

Content, Design and Export share one row of section chips. A chip scrolls to its
section and stays marked while that section is in view. Phones have room for one
thing at a time, so there the picked section shows without an accordion around
it.

## Typed inputs and confirmations

Email, phone and link fields open the matching keyboard. Dates come from a
calendar whose month and year open their own grids, and can still be typed.
Actions with no visible result, such as saving a backup or a palette, show a
short toast. Errors stay next to their cause until they are fixed.

## Help on every field

Each field has a label, a one-line hint under it, and an example as its placeholder. The hint tells people what to write and, where it matters, what employers look for. It is linked with `aria-describedby`, so screen readers read it with the field. Hints and examples live in the locale files under `help.<section>.<field>`; dates and other shared fields fall back to `help.common`. [A unit test](../apps/resume/src/data/fieldHelp.test.ts) fails when a field has no hint, or a free-text field no example, in any locale.

Labels stay outside the box and placeholders only hold examples, because text that disappears on typing cannot carry instructions ([Placeholders in form fields are harmful](https://www.nngroup.com/articles/form-design-placeholders/)).

## Plain language

Copy uses everyday words and speaks to the reader: "Save a backup file" rather than "Export JSON". File formats and raw data tools sit in the collapsed **Advanced: backup files** section of the Export tab, which follows progressive disclosure ([Progressive disclosure](https://www.nngroup.com/articles/progressive-disclosure/)). Every empty section says what to add next, for example "Add your most recent job first".

## Checking a change

When a change touches the editor flow, walk through it from a blank start on desktop and on a phone-sized screen, in every locale, with the keyboard only.
