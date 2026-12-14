import { describe, expect, it } from "vitest";
import { formatDateRange, formatDateValue, parseDurationString } from "@/utils/dates";

describe("formatDateValue", () => {
  it("formats structured dates and keeps free text as written", () => {
    expect(formatDateValue("2021-03", "en-US")).toBe("Mar 2021");
    expect(formatDateValue("2021", "en-US")).toBe("2021");
    expect(formatDateValue("Summer 2019", "en-US")).toBe("Summer 2019");
    expect(formatDateValue(undefined, "en-US")).toBe("");
    expect(formatDateValue("2021-13", "en-US")).toBe("2021-13");
  });
});

describe("formatDateRange", () => {
  it("joins the ends and shows ongoing ranges as present", () => {
    expect(formatDateRange({ startDate: "2021-03", isCurrent: true }, "en-US", "Present")).toBe(
      "Mar 2021 – Present",
    );
    expect(formatDateRange({ startDate: "2018", endDate: "2020" }, "en-US", "Present")).toBe(
      "2018 – 2020",
    );
    expect(formatDateRange({ endDate: "2020" }, "en-US", "Present")).toBe("2020");
    expect(formatDateRange({}, "en-US", "Present")).toBe("");
  });
});

describe("parseDurationString", () => {
  it.each([
    ["2021 - Present", { startDate: "2021", isCurrent: true }],
    ["2021 – in corso", { startDate: "2021", isCurrent: true }],
    ["2018 - 2020", { startDate: "2018", endDate: "2020" }],
    ["Mar 2021 to Jun 2022", { startDate: "Mar 2021", endDate: "Jun 2022" }],
    ["2020", { startDate: "2020" }],
    ["   ", {}],
    ["07/2022 - in corso", { startDate: "2022-07", isCurrent: true }],
    ["09/2019 - 06/2022", { startDate: "2019-09", endDate: "2022-06" }],
    // An already-structured range must survive: a bare hyphen only splits with spaces.
    ["2018-09", { startDate: "2018-09" }],
    ["2018-09 – 2020-07", { startDate: "2018-09", endDate: "2020-07" }],
  ])("splits %j", (input, expected) => {
    expect(parseDurationString(input)).toEqual(expected);
  });
});
