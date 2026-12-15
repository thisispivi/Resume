# PDF export

**Download PDF** runs [the print export](../apps/resume/src/utils/print.ts), which opens the browser's print dialog, and "Save as PDF" writes the file. The PDF has real text in the resume's fonts, so it can be selected and searched and applicant tracking systems can read it. Links stay clickable. The export names the file through the document title and restores the title after printing.

- [The print stylesheet](../apps/resume/src/styles/base/_print.scss) hides the editor and prints only the resume on A4 pages at its fixed width from [resumePage.ts](../apps/resume/src/data/resumePage.ts), without the editor zoom. It does this even when a mobile editing tab hides the preview. It loads after every other stylesheet, so its overrides win.
- A resume that fits one page prints edge to edge, like the preview. A longer one keeps a margin above and below the text of every page, except above the first. `pageBreaks` in the export places the preview's page guides where the printed pages break, so the page count matches the PDF.
- Entries, tags, bullets and contact items never split across pages, and a heading stays with what follows it.
- The export hands the template's background color and pattern, plus a stripe for a full-height sidebar, to the page box. Every page and its margins then continue the resume's look.
- [The PDF test](../apps/resume/e2e/pdf-export.spec.ts) prints with Chromium's print engine. It covers zoom, mobile tabs, page breaks, text and the file name, and recovery from failure. Before shipping print changes, save a PDF from the dialog in Chrome and Firefox. Check typography, page breaks, backgrounds and links.
