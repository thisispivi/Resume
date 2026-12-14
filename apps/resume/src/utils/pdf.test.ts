import { describe, expect, it } from "vitest";
import { scaleCaptureShadows } from "@/utils/pdf";

describe("scaleCaptureShadows", () => {
  it("moves outer shadows back onto a scaled capture", () => {
    expect(scaleCaptureShadows("rgb(255, 0, 110) 6px 6px 0px 0px", 2)).toBe(
      "rgb(255, 0, 110) 10012px 12px 0px 0px",
    );
  });

  it("scales inset shadows without the mask offset and keeps every layer", () => {
    expect(
      scaleCaptureShadows(
        "rgb(0, 0, 0) 0px 0px 0px 5px, rgba(0, 0, 0, 0.5) 1px 2px 3px 0px inset",
        2,
      ),
    ).toBe("rgb(0, 0, 0) 10000px 0px 0px 5px, rgba(0, 0, 0, 0.5) 2px 4px 6px 0px inset");
  });

  it("converts color-mix colors and leaves unknown values alone", () => {
    expect(scaleCaptureShadows("color(srgb 1 0 0 / 0.5) 0px 1px 2px 0px", 2)).toBe(
      "rgba(255, 0, 0, 0.5) 10000px 2px 4px 0px",
    );
    expect(scaleCaptureShadows("none", 2)).toBe("none");
  });
});
