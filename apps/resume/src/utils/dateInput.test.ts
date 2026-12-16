import { describe, expect, it } from "vitest";
import { formatDateInput, parseDateInput } from "@/utils/dateInput";

describe("date input", () => {
  it("round-trips months and days in the locale's order", () => {
    expect(formatDateInput("2021-03", "month", "en-US")).toBe("03/2021");
    expect(parseDateInput("3/2021", "month", "en-US")).toBe("2021-03");
    expect(formatDateInput("1995-04-12", "day", "en-US")).toBe("04/12/1995");
    expect(formatDateInput("1995-04-12", "day", "it-IT")).toBe("12/04/1995");
    expect(parseDateInput("12/04/1995", "day", "it-IT")).toBe("1995-04-12");
  });

  it("refuses dates that do not exist", () => {
    expect(parseDateInput("13/2021", "month", "en-US")).toBeNull();
    expect(parseDateInput("31/02/1995", "day", "it-IT")).toBeNull();
    expect(parseDateInput("Summer 2019", "month", "en-US")).toBeNull();
  });
});
