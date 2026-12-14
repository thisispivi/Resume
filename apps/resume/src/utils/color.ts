// Matches the light --ink token that resume body text uses.
export const RESUME_INK = "#111827";
export const WHITE = "#ffffff";

type Rgb = [number, number, number];

function toRgb(hex: string): Rgb {
  const value = Number.parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function toHex(rgb: Rgb) {
  return `#${rgb.map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
}

function luminance(rgb: Rgb) {
  const [red, green, blue] = rgb.map((channel) => {
    const value = channel / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

/** WCAG 2 contrast ratio between two `#rrggbb` colors. */
export function contrastRatio(first: string, second: string) {
  const [light, dark] = [luminance(toRgb(first)), luminance(toRgb(second))].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}

/** White or the resume ink, whichever reads better as text on `background`. */
export function textOn(background: string) {
  return contrastRatio(WHITE, background) > contrastRatio(RESUME_INK, background)
    ? WHITE
    : RESUME_INK;
}

/**
 * Returns `color` unchanged when it already reads on `background`, otherwise
 * mixes it toward black or white just enough to reach `ratio`, so palette
 * accents keep their hue as body-size text.
 */
export function readableOn(color: string, background: string, ratio = 4.5) {
  const backdrop = luminance(toRgb(background));
  const target = (backdrop + 0.05) / 0.05 > 1.05 / (backdrop + 0.05) ? 0 : 255;
  const rgb = toRgb(color);
  for (let step = 0; step <= 20; step++) {
    const mixed = rgb.map((channel) =>
      Math.round(channel + ((target - channel) * step) / 20),
    ) as Rgb;
    if (contrastRatio(toHex(mixed), background) >= ratio) return toHex(mixed);
  }
  return toHex([target, target, target]);
}
