# PDF export

The [PDF exporter](../apps/resume/src/utils/pdf.ts) loads only when the user requests a download. It captures the actual resume with html2canvas and writes A4 pages with jsPDF. The result contains raster images and clickable link annotations.

- Keep fixed A4 widths from [resumePage.ts](../apps/resume/src/data/resumePage.ts). Capture reveals the preview in its private frame and removes the editor zoom transform, including when a mobile editing tab hides the preview.
- The capture waits for fonts, restores blocked same-origin stylesheet rules in the frame, and converts color values that html2canvas cannot parse. Keep the site content security policy in [index.html](../apps/resume/index.html).
- Page breaks move away from visible content when room allows, and keep short sections and entries, and a heading with its first line, on one page. Continued pages get a top margin, and every full page a bottom one. The margins continue whatever runs across the break (sidebars, split boxes, background patterns), and the last page stretches to the bottom edge. Link rectangles use the actual page slices.
- html2canvas draws box shadows with canvas shadow offsets that ignore its capture scale. The exporter pre-scales them, and drops shadows on rounded or transformed elements, which html2canvas would flood. [The PDF test](../apps/resume/e2e/pdf-export.spec.ts) covers zoom, mobile tabs, page breaks, and recovery from failure.
- Download and open a PDF before shipping changes that affect capture. Inspect typography, page boundaries, and link destinations, especially when testing Firefox or changing template styles.
