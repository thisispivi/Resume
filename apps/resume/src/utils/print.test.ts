import { describe, expect, it } from "vitest";
import { pageBreaks } from "@/utils/print";

describe("printed page breaks", () => {
  it("prints a resume that fits one page without breaks", () => {
    expect(pageBreaks(1123)).toEqual([]);
  });

  it("keeps a margin above and below the text once the resume runs longer", () => {
    expect(pageBreaks(1124)).toEqual([1087]);
    expect(pageBreaks(2138)).toEqual([1087]);
    expect(pageBreaks(2139)).toEqual([1087, 2138]);
  });
});
