/**
 * Self-hosted resume fonts. Each family is bundled from Fontsource and loaded on
 * demand, so no font is requested from a third-party CDN.
 */
export interface ResumeFont {
  family: string;
  category: "sans-serif" | "serif" | "monospace" | "display";
  /** Variable Fontsource packages register the family as "<family> Variable". */
  isVariable: boolean;
  load: () => Promise<unknown>;
}

const variable = (
  family: string,
  category: ResumeFont["category"],
  load: () => Promise<unknown>,
): ResumeFont => ({ family, category, isVariable: true, load });

const fixed = (
  family: string,
  category: ResumeFont["category"],
  load: () => Promise<unknown>,
): ResumeFont => ({ family, category, isVariable: false, load });

export const RESUME_FONTS: ResumeFont[] = [
  variable("Inter", "sans-serif", () => import("@fontsource-variable/inter")),
  variable("Manrope", "sans-serif", () => import("@fontsource-variable/manrope")),
  variable("Outfit", "sans-serif", () => import("@fontsource-variable/outfit")),
  variable("Space Grotesk", "sans-serif", () => import("@fontsource-variable/space-grotesk")),
  variable("IBM Plex Sans", "sans-serif", () => import("@fontsource-variable/ibm-plex-sans")),
  variable("Source Sans 3", "sans-serif", () => import("@fontsource-variable/source-sans-3")),
  variable("Syne", "sans-serif", () => import("@fontsource-variable/syne")),
  variable("DM Sans", "sans-serif", () => import("@fontsource-variable/dm-sans")),
  fixed("Barlow", "sans-serif", () =>
    Promise.all([import("@fontsource/barlow/400.css"), import("@fontsource/barlow/600.css")]),
  ),
  fixed("Barlow Condensed", "sans-serif", () =>
    Promise.all([
      import("@fontsource/barlow-condensed/500.css"),
      import("@fontsource/barlow-condensed/700.css"),
    ]),
  ),
  fixed("Lato", "sans-serif", () =>
    Promise.all([import("@fontsource/lato/400.css"), import("@fontsource/lato/700.css")]),
  ),
  variable("Montserrat", "sans-serif", () => import("@fontsource-variable/montserrat")),
  variable("Open Sans", "sans-serif", () => import("@fontsource-variable/open-sans")),
  fixed("Poppins", "sans-serif", () =>
    Promise.all([
      import("@fontsource/poppins/400.css"),
      import("@fontsource/poppins/600.css"),
      import("@fontsource/poppins/700.css"),
    ]),
  ),
  variable("Nunito", "sans-serif", () => import("@fontsource-variable/nunito")),
  variable("Raleway", "sans-serif", () => import("@fontsource-variable/raleway")),
  variable("Work Sans", "sans-serif", () => import("@fontsource-variable/work-sans")),
  variable("Lexend", "sans-serif", () => import("@fontsource-variable/lexend")),
  variable("Figtree", "sans-serif", () => import("@fontsource-variable/figtree")),
  variable("Archivo", "sans-serif", () => import("@fontsource-variable/archivo")),
  variable("Karla", "sans-serif", () => import("@fontsource-variable/karla")),
  variable(
    "Plus Jakarta Sans",
    "sans-serif",
    () => import("@fontsource-variable/plus-jakarta-sans"),
  ),
  variable("Sora", "sans-serif", () => import("@fontsource-variable/sora")),
  variable("Oswald", "sans-serif", () => import("@fontsource-variable/oswald")),
  variable("Roboto", "sans-serif", () => import("@fontsource-variable/roboto")),
  variable("Jost", "sans-serif", () => import("@fontsource-variable/jost")),
  variable("Playfair Display", "serif", () =>
    Promise.all([
      import("@fontsource-variable/playfair-display"),
      import("@fontsource-variable/playfair-display/wght-italic.css"),
    ]),
  ),
  variable("EB Garamond", "serif", () =>
    Promise.all([
      import("@fontsource-variable/eb-garamond"),
      import("@fontsource-variable/eb-garamond/wght-italic.css"),
    ]),
  ),
  variable("Source Serif 4", "serif", () =>
    Promise.all([
      import("@fontsource-variable/source-serif-4"),
      import("@fontsource-variable/source-serif-4/wght-italic.css"),
    ]),
  ),
  variable("Cormorant Garamond", "serif", () =>
    Promise.all([
      import("@fontsource-variable/cormorant-garamond"),
      import("@fontsource-variable/cormorant-garamond/wght-italic.css"),
    ]),
  ),
  variable("Fraunces", "serif", () =>
    Promise.all([
      import("@fontsource-variable/fraunces"),
      import("@fontsource-variable/fraunces/wght-italic.css"),
    ]),
  ),
  variable("Newsreader", "serif", () =>
    Promise.all([
      import("@fontsource-variable/newsreader"),
      import("@fontsource-variable/newsreader/wght-italic.css"),
    ]),
  ),
  variable("Crimson Pro", "serif", () =>
    Promise.all([
      import("@fontsource-variable/crimson-pro"),
      import("@fontsource-variable/crimson-pro/wght-italic.css"),
    ]),
  ),
  variable("Libre Baskerville", "serif", () =>
    Promise.all([
      import("@fontsource-variable/libre-baskerville"),
      import("@fontsource-variable/libre-baskerville/wght-italic.css"),
    ]),
  ),
  variable("Lora", "serif", () =>
    Promise.all([
      import("@fontsource-variable/lora"),
      import("@fontsource-variable/lora/wght-italic.css"),
    ]),
  ),
  fixed("DM Serif Display", "serif", () => import("@fontsource/dm-serif-display/400.css")),
  variable("JetBrains Mono", "monospace", () => import("@fontsource-variable/jetbrains-mono")),
  fixed("IBM Plex Mono", "monospace", () =>
    Promise.all([
      import("@fontsource/ibm-plex-mono/400.css"),
      import("@fontsource/ibm-plex-mono/600.css"),
    ]),
  ),
  fixed("Space Mono", "monospace", () =>
    Promise.all([
      import("@fontsource/space-mono/400.css"),
      import("@fontsource/space-mono/700.css"),
    ]),
  ),
  fixed("Courier Prime", "monospace", () =>
    Promise.all([
      import("@fontsource/courier-prime/400.css"),
      import("@fontsource/courier-prime/700.css"),
    ]),
  ),
  fixed("VT323", "monospace", () => import("@fontsource/vt323/400.css")),
  fixed("Archivo Black", "display", () => import("@fontsource/archivo-black/400.css")),
  fixed("Righteous", "display", () => import("@fontsource/righteous/400.css")),
  fixed("Chakra Petch", "display", () =>
    Promise.all([
      import("@fontsource/chakra-petch/400.css"),
      import("@fontsource/chakra-petch/600.css"),
    ]),
  ),
  fixed("Poiret One", "display", () => import("@fontsource/poiret-one/400.css")),
  fixed("Bungee", "display", () => import("@fontsource/bungee/400.css")),
  variable("Orbitron", "display", () => import("@fontsource-variable/orbitron")),
  fixed("Press Start 2P", "display", () => import("@fontsource/press-start-2p/400.css")),
  fixed("Bangers", "display", () => import("@fontsource/bangers/400.css")),
  fixed("Permanent Marker", "display", () => import("@fontsource/permanent-marker/400.css")),
];

const FALLBACKS: Record<ResumeFont["category"], string> = {
  "sans-serif": '"Segoe UI", "Helvetica Neue", Arial, sans-serif',
  serif: "Georgia, serif",
  monospace: '"Courier New", monospace',
  display: '"Segoe UI", Arial, sans-serif',
};

export function findFont(family: unknown) {
  return RESUME_FONTS.find((font) => font.family === family);
}

const cssFamily = (font: ResumeFont) => (font.isVariable ? `${font.family} Variable` : font.family);

/** CSS font-family value with fallbacks for the given font. */
export function buildFontStack(font: ResumeFont) {
  return `"${cssFamily(font)}", ${FALLBACKS[font.category]}`;
}

const loadedFonts = new Map<string, Promise<void>>();

/** Loads a font's faces and resolves once the regular and bold weights can render. */
export function loadFont(font: ResumeFont): Promise<void> {
  const existing = loadedFonts.get(font.family);
  if (existing) return existing;

  const name = `"${cssFamily(font)}"`;
  const promise = font
    .load()
    .then(() =>
      Promise.all([document.fonts.load(`400 1em ${name}`), document.fonts.load(`700 1em ${name}`)]),
    )
    .then(
      () => undefined,
      // A missing face falls back to the stack; the resume still renders.
      () => undefined,
    );
  loadedFonts.set(font.family, promise);
  return promise;
}
