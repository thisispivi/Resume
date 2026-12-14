import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import { A4_HEIGHT_PX, A4_WIDTH_PX } from "@/data/resumePage";

interface PdfOptions {
  elementId: string;
  fileName: string;
}

interface PdfLinkBox {
  left: number;
  top: number;
  width: number;
  height: number;
  url: string;
}

interface CaptureBand {
  top: number;
  bottom: number;
}

interface CaptureBands {
  /** Text and boxed labels: a break through them cuts something visible. */
  text: CaptureBand[];
  /** Text plus blocks that read better unsplit, such as a heading and its first entry. */
  all: CaptureBand[];
}

const CAPTURE_SCALE = 2;
// Space above continued content and below every full page, in CSS pixels.
const PAGE_MARGIN = 36;
// Rows above a page break that the margin fill continues, in canvas pixels.
const FILL_ROWS = 4 * CAPTURE_SCALE;
// Roughly one entry line below a section heading, in CSS pixels.
const KEEP_WITH_HEADING = 30;
// Sections and entries up to this tall move to the next page whole instead of splitting, in CSS pixels.
const KEEP_BLOCK_HEIGHT = 220;
// Padding and border around a boxed section label, in CSS pixels.
const LABEL_PADDING = 6;
// html2canvas draws outer box shadows from a shape this far off the canvas.
const SHADOW_MASK_OFFSET = 10_000;

const CAPTURE_COLOR_PROPERTIES = [
  "background-color",
  "background-image",
  "border-top-color",
  "border-right-color",
  "border-bottom-color",
  "border-left-color",
  "color",
] as const;

const SRGB_COLOR = /color\(srgb ([\d.+-]+) ([\d.+-]+) ([\d.+-]+)(?: \/ ([\d.+-]+))?\)/g;
const BOX_SHADOW = /^(.*\))\s+(-?[\d.]+)px\s+(-?[\d.]+)px\s+([\d.]+)px\s+(-?[\d.]+)px(\s+inset)?$/;

function toRgba(value: string) {
  return value.replace(SRGB_COLOR, (_, red, green, blue, alpha = "1") => {
    const channels = [red, green, blue].map((channel) => Math.round(Number(channel) * 255));
    return `rgba(${channels.join(", ")}, ${alpha})`;
  });
}

// Canvas shadow offsets and blur ignore html2canvas's scale, so outer box
// shadows would land off the page. Pre-scale them to where they belong.
export function scaleCaptureShadows(value: string, scale: number) {
  return value
    .split(/,(?![^(]*\))/)
    .map((shadow) => {
      const match = BOX_SHADOW.exec(shadow.trim());
      if (!match) return shadow;
      const [, color, x, y, blur, spread, inset = ""] = match;
      const offsetX = Number(x) * scale + (inset ? 0 : (scale - 1) * SHADOW_MASK_OFFSET);
      return `${toRgba(color)} ${offsetX}px ${Number(y) * scale}px ${Number(blur) * scale}px ${spread}px${inset}`;
    })
    .join(", ");
}

function normalizeCaptureStyles(root: HTMLElement) {
  const view = root.ownerDocument.defaultView;
  if (!view) return;

  for (const element of [root, ...root.querySelectorAll<HTMLElement>("*")]) {
    const styles = view.getComputedStyle(element);
    // Browsers serialize color-mix() as color(srgb ...), which html2canvas cannot parse.
    for (const property of CAPTURE_COLOR_PROPERTIES) {
      const current = styles.getPropertyValue(property);
      if (current.includes("color(srgb ")) element.style.setProperty(property, toRgba(current));
    }
    const shadow = styles.boxShadow;
    if (shadow !== "none") {
      // html2canvas cannot mask a shadow around curves or under a transform; it floods the element.
      const isUnsafe = /[1-9]/.test(styles.borderRadius) || styles.transform !== "none";
      element.style.setProperty(
        "box-shadow",
        isUnsafe ? "none" : scaleCaptureShadows(shadow, CAPTURE_SCALE),
      );
    }
  }
}

function restoreCaptureStyles(clone: Document) {
  // Firefox can block the linked CSS in html2canvas's about:blank frame under the site CSP.
  for (const link of clone.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')) {
    if (link.sheet || new URL(link.href).origin !== window.location.origin) continue;

    const sheet = Array.from(document.styleSheets).find((sheet) => sheet.href === link.href);
    if (!sheet) continue;

    const style = clone.createElement("style");
    style.media = link.media;
    style.textContent = Array.from(sheet.cssRules, (rule) => rule.cssText).join("\n");
    link.replaceWith(style);
  }
}

function measureCaptureBands(root: HTMLElement, top: number): CaptureBands {
  const document = root.ownerDocument;
  const range = document.createRange();
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const text: CaptureBand[] = [];
  const keep: CaptureBand[] = [];

  function addBand(bands: CaptureBand[], from: number, to: number) {
    if (to <= from) return;
    bands.push({
      top: Math.floor((from - top) * CAPTURE_SCALE),
      bottom: Math.ceil((to - top) * CAPTURE_SCALE),
    });
  }
  function textBox(element: Element) {
    range.selectNodeContents(element);
    return range.getBoundingClientRect();
  }

  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.textContent?.trim()) continue;
    range.selectNodeContents(node);
    for (const rect of range.getClientRects()) {
      if (rect.width) addBand(text, rect.top, rect.bottom);
    }
  }
  // Boxed labels reach past their text, so a break must clear the whole box.
  for (const element of root.querySelectorAll("a, img, svg, .avatar, .resume-tag")) {
    const rect = element.getBoundingClientRect();
    if (rect.width) addBand(text, rect.top, rect.bottom);
  }
  for (const title of root.querySelectorAll(".tpl__section-title")) {
    // Gutter layouts stretch the title box down the section, so measure its text.
    const heading = textBox(title);
    addBand(text, heading.top - LABEL_PADDING, heading.bottom + LABEL_PADDING);
    const section = title.closest(".resume-section")?.getBoundingClientRect();
    if (!section) continue;
    const bottom =
      section.height <= KEEP_BLOCK_HEIGHT ? section.bottom : heading.bottom + KEEP_WITH_HEADING;
    addBand(keep, section.top, bottom);
  }
  // Short entries stay whole; long ones keep at least their title and subtitle together.
  for (const entry of root.querySelectorAll(".resume-entry")) {
    const box = entry.getBoundingClientRect();
    const head =
      entry.querySelector(".resume-entry__subtitle") ??
      entry.querySelector(".resume-entry__header");
    const bottom =
      box.height <= KEEP_BLOCK_HEIGHT ? box.bottom : head?.getBoundingClientRect().bottom;
    if (bottom) addBand(keep, box.top, bottom);
  }

  const byTop = (a: CaptureBand, b: CaptureBand) => b.top - a.top;
  return { text: text.sort(byTop), all: [...text, ...keep].sort(byTop) };
}

function findPageEnd(start: number, limit: number, bands: CaptureBands) {
  // Prefer a break that keeps blocks whole, then any break between lines.
  for (const candidates of [bands.all, bands.text]) {
    let end = limit;
    for (const band of candidates) {
      if (band.top < end && end < band.bottom) end = band.top;
    }
    if (end > start + (limit - start) * 0.75) return end;
  }

  // An oversized or continuous block can leave no nearby gap. Always make forward progress.
  return limit;
}

/** Returns where each page starts; later pages leave a top margin and every full page a bottom one. */
function paginate(height: number, pageHeight: number, bands: CaptureBands) {
  const margin = PAGE_MARGIN * CAPTURE_SCALE;
  const starts = [0];
  for (let start = 0, top = 0; height - start > pageHeight - top; top = margin) {
    start = findPageEnd(start, start + pageHeight - top - margin, bands);
    starts.push(start);
  }
  return starts;
}

/**
 * Builds the one-pixel row that fills the margins at a break. It continues
 * whatever sits just above the break, so a split box or sidebar carries on and
 * a gap stays a gap; the per-column median drops thin rules and pattern lines.
 */
function marginRow(canvas: HTMLCanvasElement, y: number, bands: CaptureBand[]) {
  let top = Math.max(0, y - FILL_ROWS);
  for (const band of bands) {
    if (band.bottom <= y) top = Math.max(top, band.bottom);
  }
  const bottom = Math.min(y, canvas.height);
  if (bottom <= top) top = Math.max(0, bottom - 1);

  const context = canvas.getContext("2d");
  const row = document.createElement("canvas");
  row.width = canvas.width;
  row.height = 1;
  const rowContext = row.getContext("2d");
  if (!context || !rowContext) return row;

  const rows = bottom - top;
  const { data } = context.getImageData(0, top, canvas.width, rows);
  const pixels = rowContext.createImageData(canvas.width, 1);
  const values: number[] = [];
  for (let index = 0; index < canvas.width * 4; index++) {
    for (let line = 0; line < rows; line++) values[line] = data[line * canvas.width * 4 + index];
    values.length = rows;
    pixels.data[index] = values.sort((a, b) => a - b)[rows >> 1];
  }
  rowContext.putImageData(pixels, 0, 0);
  return row;
}

/**
 * Fills a page margin at a break. A template with a background pattern
 * declares its period in --pdf-fill-period; the clear rows above the break are
 * tiled so the pattern carries on. Anything else gets the stretched margin row.
 */
function drawMargin(
  target: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  y: number,
  area: { top: number; height: number; isAboveContent: boolean },
  bands: CaptureBand[],
  period: number,
) {
  const { top, height, isAboveContent } = area;
  const block = y - period;
  const isClear =
    period > 0 && block >= 0 && !bands.some((band) => band.top < y && band.bottom > block);
  if (!isClear) {
    target.drawImage(marginRow(canvas, y, bands), 0, top, canvas.width, height);
    return;
  }

  target.save();
  target.beginPath();
  target.rect(0, top, canvas.width, height);
  target.clip();
  // Tiles meet the content edge exactly, so the seam keeps the pattern's phase.
  const first = isAboveContent ? top + height - Math.ceil(height / period) * period : top;
  for (let tileTop = first; tileTop < top + height; tileTop += period) {
    target.drawImage(canvas, 0, block, canvas.width, period, 0, tileTop, canvas.width, period);
  }
  target.restore();
}

/**
 * Captures a DOM element as an image and saves it as an A4 PDF.
 *
 * Page boundaries avoid visible text and images when there is room to move the
 * break. Anchors are re-drawn as invisible link boxes over the captured pages.
 */
export const generateResumePdf = async ({ elementId, fileName }: PdfOptions) => {
  const element = document.getElementById(elementId);
  if (!element) {
    throw new Error("Resume element not found.");
  }

  const backgroundColor = getComputedStyle(element).backgroundColor;
  let linkBoxes: PdfLinkBox[] = [];
  let bands: CaptureBands = { text: [], all: [] };
  let pageStarts = [0];
  let fillPeriod = 0;
  const captureOptions = {
    scale: CAPTURE_SCALE,
    scrollX: 0,
    scrollY: 0,
    useCORS: true,
    logging: false,
    backgroundColor,
    // html2canvas awaits the clone callback even though its public type returns void.
    onclone: async (clonedDocument: Document, clonedElement: HTMLElement) => {
      restoreCaptureStyles(clonedDocument);
      clonedElement.closest(".app__preview")?.classList.add("app__preview--capturing");
      const scaler = clonedElement.closest<HTMLElement>(".preview-stage__scaler");
      scaler?.style.removeProperty("transform");

      // Lay out the revealed preview so its fonts are requested before we measure it.
      clonedElement.getBoundingClientRect();
      await clonedDocument.fonts.ready;
      normalizeCaptureStyles(clonedElement);

      const { left, top, width, height } = clonedElement.getBoundingClientRect();
      bands = measureCaptureBands(clonedElement, top);
      const pageHeight = Math.round((width * CAPTURE_SCALE * A4_HEIGHT_PX) / A4_WIDTH_PX);
      pageStarts = paginate(Math.round(height * CAPTURE_SCALE), pageHeight, bands);
      const template = clonedElement.querySelector(".tpl") ?? clonedElement;
      const period = Number.parseFloat(
        getComputedStyle(template).getPropertyValue("--pdf-fill-period"),
      );
      fillPeriod = Number.isFinite(period) ? Math.round(period * CAPTURE_SCALE) : 0;
      // Stretch the page so the last one is full and its backgrounds reach the bottom edge.
      const lastTop = pageStarts.length > 1 ? PAGE_MARGIN * CAPTURE_SCALE : 0;
      clonedElement.style.minHeight = `${(pageStarts[pageStarts.length - 1] + pageHeight - lastTop) / CAPTURE_SCALE}px`;
      linkBoxes = Array.from(
        clonedElement.querySelectorAll<HTMLAnchorElement>("a[href]"),
        (link) => {
          const bounds = link.getBoundingClientRect();
          return {
            left: bounds.left - left,
            top: bounds.top - top,
            width: bounds.width,
            height: bounds.height,
            url: link.href,
          };
        },
      );
    },
  };
  const canvas = await html2canvas(element, captureOptions);

  if (canvas.width === 0 || canvas.height === 0) {
    throw new Error("Resume capture is empty.");
  }

  const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();

  const pagePx = Math.round((canvas.width * A4_HEIGHT_PX) / A4_WIDTH_PX);
  const mmPerCanvasPx = pageWidth / canvas.width;
  const mmPerDomPx = CAPTURE_SCALE * mmPerCanvasPx;

  const sliceCanvas = document.createElement("canvas");
  sliceCanvas.width = canvas.width;
  sliceCanvas.height = pagePx;
  const sliceContext = sliceCanvas.getContext("2d");
  if (!sliceContext) {
    throw new Error("Unable to prepare the PDF canvas.");
  }

  for (const [index, sourceY] of pageStarts.entries()) {
    const top = index === 0 ? 0 : PAGE_MARGIN * CAPTURE_SCALE;
    const sourceEnd = Math.min(pageStarts[index + 1] ?? canvas.height, sourceY + pagePx - top);
    const sourceHeight = sourceEnd - sourceY;

    sliceContext.fillStyle = backgroundColor;
    sliceContext.fillRect(0, 0, canvas.width, pagePx);
    if (top > 0) {
      const area = { top: 0, height: top, isAboveContent: true };
      drawMargin(sliceContext, canvas, sourceY, area, bands.text, fillPeriod);
    }
    sliceContext.drawImage(
      canvas,
      0,
      sourceY,
      canvas.width,
      sourceHeight,
      0,
      top,
      canvas.width,
      sourceHeight,
    );
    const filled = top + sourceHeight;
    if (filled < pagePx) {
      const area = { top: filled, height: pagePx - filled, isAboveContent: false };
      drawMargin(sliceContext, canvas, sourceEnd, area, bands.text, fillPeriod);
    }

    if (index > 0) pdf.addPage();
    pdf.addImage(
      sliceCanvas.toDataURL("image/jpeg", 0.95),
      "JPEG",
      0,
      0,
      pageWidth,
      pageHeight,
      undefined,
      "FAST",
    );

    const pageTop = sourceY / CAPTURE_SCALE;
    const pageBottom = sourceEnd / CAPTURE_SCALE;
    const offset = top * mmPerCanvasPx;
    for (const { left, top: linkTopPx, width, height, url } of linkBoxes) {
      const linkTop = Math.max(linkTopPx, pageTop);
      const linkBottom = Math.min(linkTopPx + height, pageBottom);
      if (linkTop >= linkBottom) continue;
      pdf.link(
        left * mmPerDomPx,
        (linkTop - pageTop) * mmPerDomPx + offset,
        width * mmPerDomPx,
        (linkBottom - linkTop) * mmPerDomPx,
        { url },
      );
    }
  }

  pdf.save(fileName);
};
