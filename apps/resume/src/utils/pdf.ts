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

/**
 * Captures a DOM element as an image and saves it as an A4 PDF.
 *
 * Content taller than one page is sliced into as many pages as it needs, so a
 * long resume is never silently cropped. Anchors are re-drawn as invisible link
 * boxes on whichever page they land on, keeping URLs clickable in the export.
 */
export const generateResumePdf = async ({ elementId, fileName }: PdfOptions) => {
  const element = document.getElementById(elementId);
  if (!element) {
    throw new Error("Resume element not found.");
  }

  const backgroundColor = getComputedStyle(element).backgroundColor;
  let linkBoxes: PdfLinkBox[] = [];
  const captureOptions = {
    scale: CAPTURE_SCALE,
    scrollX: 0,
    scrollY: 0,
    useCORS: true,
    logging: false,
    backgroundColor,
    // html2canvas awaits the clone callback even though its public type returns void.
    onclone: async (clonedDocument: Document, clonedElement: HTMLElement) => {
      clonedElement.closest(".app__preview")?.classList.add("app__preview--capturing");
      const scaler = clonedElement.closest<HTMLElement>(".preview-stage__scaler");
      scaler?.style.removeProperty("transform");

      // Lay out the revealed preview so its fonts are requested before we measure it.
      clonedElement.getBoundingClientRect();
      await clonedDocument.fonts.ready;
      normalizeCaptureColors(clonedElement);

      const { left, top } = clonedElement.getBoundingClientRect();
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
  const pageCount = Math.max(1, Math.ceil(canvas.height / sliceHeight));
  const mmPerCanvasPx = pageWidth / canvas.width;

  const sliceCanvas = document.createElement("canvas");
  sliceCanvas.width = canvas.width;
  const sliceContext = sliceCanvas.getContext("2d");
  if (!sliceContext) {
    throw new Error("Unable to prepare the PDF canvas.");
  }

  for (let page = 0; page < pageCount; page += 1) {
    const sourceY = page * sliceHeight;
    const sourceHeight = Math.min(sliceHeight, canvas.height - sourceY);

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

    if (page > 0) pdf.addPage();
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
  }

  const pageHeightInDomPx = sliceHeight / CAPTURE_SCALE;
  const mmPerDomPx = CAPTURE_SCALE * mmPerCanvasPx;

  linkBoxes.forEach(({ left, top, width, height, url }) => {
    const page = Math.floor(top / pageHeightInDomPx);
    if (page < 0 || page >= pageCount) return;

    pdf.setPage(page + 1);
    pdf.link(
      left * mmPerDomPx,
      (top - page * pageHeightInDomPx) * mmPerDomPx,
      width * mmPerDomPx,
      height * mmPerDomPx,
      { url },
    );
  });

  pdf.save(fileName);
};
