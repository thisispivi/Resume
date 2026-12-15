import { A4_HEIGHT_PX, A4_WIDTH_PX } from "@/data/resumePage";

interface PrintOptions {
  elementId: string;
  fileName: string;
}

/** Margin above and below the text of every page of a resume longer than one page. */
const PAGE_MARGIN_PX = 36;
const TRANSPARENT = "rgba(0, 0, 0, 0)";

/**
 * Where the printed pages of a resume of the given height break, as offsets
 * into the resume. One page prints edge to edge like the preview; a longer
 * resume keeps the margin above and below the text of every page.
 */
export function pageBreaks(height: number) {
  const breaks: number[] = [];
  if (height <= A4_HEIGHT_PX) return breaks;
  const pageText = A4_HEIGHT_PX - 2 * PAGE_MARGIN_PX;
  for (let offset = A4_HEIGHT_PX - PAGE_MARGIN_PX; offset < height; offset += pageText) {
    breaks.push(offset);
  }
  return breaks;
}

/** A full-height stripe where a sidebar column sits, or null for any other aside. */
function sidebarStripe(page: HTMLElement, aside: Element | null) {
  if (!aside) return null;
  const color = getComputedStyle(aside).backgroundColor;
  const pageBox = page.getBoundingClientRect();
  const box = aside.getBoundingClientRect();
  // A panel sized to its content stays where it is; only a full-height column continues.
  if (color === TRANSPARENT || box.top - pageBox.top > 1 || pageBox.bottom - box.bottom > 1) {
    return null;
  }
  // The preview is scaled to fit the stage; measure in unscaled page pixels.
  const scale = pageBox.width / A4_WIDTH_PX;
  const left = `${String((box.left - pageBox.left) / scale)}px`;
  const right = `${String((box.right - pageBox.left) / scale)}px`;
  return `linear-gradient(90deg, transparent ${left}, ${color} ${left} ${right}, transparent ${right})`;
}

/**
 * Paper for every printed page: the resume's own colour and pattern, plus the
 * sidebar stripe, so margins and the space after the content match the resume.
 */
function paperStyles(page: HTMLElement) {
  const template = page.querySelector<HTMLElement>(".tpl") ?? page;
  const styles = getComputedStyle(template);
  const images = styles.backgroundImage === "none" ? [] : [styles.backgroundImage];
  const sizes = images.length > 0 ? [styles.backgroundSize] : [];
  const stripe = sidebarStripe(page, template.querySelector(".tpl__aside"));
  if (stripe) {
    images.unshift(stripe);
    sizes.unshift("100% 100%");
  }
  const color =
    styles.backgroundColor === TRANSPARENT
      ? getComputedStyle(page).backgroundColor
      : styles.backgroundColor;

  return {
    hasStripe: stripe !== null,
    properties: [
      ["--print-background-color", color],
      ["--print-background-image", images.join(", ") || "none"],
      ["--print-background-size", sizes.join(", ") || "auto"],
    ],
  };
}

/**
 * Opens the browser's print dialog for the resume, whose "Save as PDF" writes
 * real text with the resume's own fonts and clickable links. The print
 * stylesheet keeps only the resume on A4 pages.
 */
export async function printResume({ elementId, fileName }: PrintOptions) {
  const page = document.getElementById(elementId);
  if (!page) {
    throw new Error("Resume element not found.");
  }
  // A font still loading would print in its fallback.
  await document.fonts.ready;

  const root = document.documentElement;
  // A mobile editing tab hides the preview; show it only while measuring, before the next paint.
  root.setAttribute("data-print-measure", "");
  const { hasStripe, properties } = paperStyles(page);
  const isMultipage = pageBreaks(page.offsetHeight).length > 0;
  root.removeAttribute("data-print-measure");

  const title = document.title;
  for (const [name, value] of properties) root.style.setProperty(name, value);
  // The stripe replaces the sidebar's own background, which would tint twice where see-through.
  root.toggleAttribute("data-print-sidebar", hasStripe);
  root.toggleAttribute("data-print-multipage", isMultipage);
  // Browsers name the saved PDF after the document title.
  document.title = fileName.replace(/\.pdf$/i, "");
  window.addEventListener(
    "afterprint",
    () => {
      document.title = title;
      for (const [name] of properties) root.style.removeProperty(name);
      root.removeAttribute("data-print-sidebar");
      root.removeAttribute("data-print-multipage");
    },
    { once: true },
  );
  window.print();
}
