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

const CAPTURE_SCALE = 2;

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

function normalizeCaptureColors(root: HTMLElement) {
  const view = root.ownerDocument.defaultView;
  if (!view) return;

  // Browsers serialize color-mix() as color(srgb ...), which html2canvas cannot parse.
  for (const element of [root, ...root.querySelectorAll<HTMLElement>("*")]) {
    const styles = view.getComputedStyle(element);
    for (const property of CAPTURE_COLOR_PROPERTIES) {
      const current = styles.getPropertyValue(property);
      if (!current.includes("color(srgb ")) continue;
      const compatible = current.replace(SRGB_COLOR, (_, red, green, blue, alpha = "1") => {
        const channels = [red, green, blue].map((value) => Math.round(Number(value) * 255));
        return `rgba(${channels.join(", ")}, ${alpha})`;
      });
      element.style.setProperty(property, compatible);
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

function measureCaptureBands(root: HTMLElement, top: number): CaptureBand[] {
  const document = root.ownerDocument;
  const range = document.createRange();
  const text = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const bands: CaptureBand[] = [];

  function addBand(rect: DOMRect) {
    if (!rect.width || !rect.height) return;
    bands.push({
      top: Math.floor((rect.top - top) * CAPTURE_SCALE),
      bottom: Math.ceil((rect.bottom - top) * CAPTURE_SCALE),
    });
  }

  for (let node = text.nextNode(); node; node = text.nextNode()) {
    if (!node.textContent?.trim()) continue;
    range.selectNodeContents(node);
    for (const rect of range.getClientRects()) addBand(rect);
  }
  for (const element of root.querySelectorAll("a, img, svg"))
    addBand(element.getBoundingClientRect());

  return bands.sort((a, b) => b.top - a.top);
}

function findPageEnd(start: number, limit: number, bands: CaptureBand[]) {
  let end = limit;
  for (const band of bands) {
    if (band.top < end && end < band.bottom) end = band.top;
  }

  // An oversized or continuous block can leave no nearby gap. Always make forward progress.
  return end > start + (limit - start) * 0.75 ? end : limit;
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
  let bands: CaptureBand[] = [];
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
      normalizeCaptureColors(clonedElement);

      const { left, top } = clonedElement.getBoundingClientRect();
      bands = measureCaptureBands(clonedElement, top);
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

  const sliceHeight = Math.round((canvas.width * A4_HEIGHT_PX) / A4_WIDTH_PX);
  const mmPerCanvasPx = pageWidth / canvas.width;
  const mmPerDomPx = CAPTURE_SCALE * mmPerCanvasPx;

  const sliceCanvas = document.createElement("canvas");
  sliceCanvas.width = canvas.width;
  const sliceContext = sliceCanvas.getContext("2d");
  if (!sliceContext) {
    throw new Error("Unable to prepare the PDF canvas.");
  }

  for (let sourceY = 0; sourceY < canvas.height;) {
    const limit = sourceY + sliceHeight;
    const sourceEnd = limit < canvas.height ? findPageEnd(sourceY, limit, bands) : canvas.height;
    const sourceHeight = sourceEnd - sourceY;

    sliceCanvas.height = sourceHeight;
    sliceContext.fillStyle = backgroundColor;
    sliceContext.fillRect(0, 0, sliceCanvas.width, sourceHeight);
    sliceContext.drawImage(
      canvas,
      0,
      sourceY,
      canvas.width,
      sourceHeight,
      0,
      0,
      canvas.width,
      sourceHeight,
    );

    if (sourceY > 0) pdf.addPage();
    pdf.addImage(
      sliceCanvas.toDataURL("image/jpeg", 0.95),
      "JPEG",
      0,
      0,
      pageWidth,
      Math.min(sourceHeight * mmPerCanvasPx, pageHeight),
      undefined,
      "FAST",
    );

    const pageTop = sourceY / CAPTURE_SCALE;
    const pageBottom = sourceEnd / CAPTURE_SCALE;
    for (const { left, top, width, height, url } of linkBoxes) {
      const linkTop = Math.max(top, pageTop);
      const linkBottom = Math.min(top + height, pageBottom);
      if (linkTop >= linkBottom) continue;
      pdf.link(
        left * mmPerDomPx,
        (linkTop - pageTop) * mmPerDomPx,
        width * mmPerDomPx,
        (linkBottom - linkTop) * mmPerDomPx,
        { url },
      );
    }
    sourceY = sourceEnd;
  }

  pdf.save(fileName);
};
