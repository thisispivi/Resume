import { describe, expect, it } from "vitest";
import {
  buildBlankResumeData,
  buildPdfFileName,
  getFirstLocale,
  getInitials,
  hasPersonalDetails,
} from "@/utils/resume";
import { formatCertificationPeriod, joinMeta } from "@/utils/resumeFormat";
import { normalizeUrl, readWebsite } from "@/utils/urls";

describe("resume helpers", () => {
  it("chooses a saved locale or the provided fallback", () => {
    const data = buildBlankResumeData();
    expect(getFirstLocale({ "it-IT": data, "en-US": data }, "en-US")).toBe("it-IT");
    expect(getFirstLocale({}, "it-IT")).toBe("it-IT");
  });

  it("derives names and initials for exports and avatars", () => {
    expect(buildPdfFileName("  Jane   Doe ")).toBe("Jane_Doe_Resume.pdf");
    expect(buildPdfFileName("  ")).toBe("Resume.pdf");
    expect(getInitials(" Jane  Doe Smith ")).toBe("JD");
    expect(getInitials("")).toBe("");
  });

  it("returns an independent blank document", () => {
    const blank = buildBlankResumeData();
    blank.contact.push({ type: "email", value: "resume@example.com" });
    expect(buildBlankResumeData().contact).toEqual([]);
  });

  it("detects nonblank personal details", () => {
    expect(hasPersonalDetails()).toBe(false);
    expect(hasPersonalDetails({ gender: " " })).toBe(false);
    expect(hasPersonalDetails({ birthPlace: "Example City" })).toBe(true);
  });

  it("formats certificates with an issue date, expiry date, or both", () => {
    const certificate = { name: "Example", issuer: "Example Institute" };
    expect(formatCertificationPeriod(certificate, "en-US")).toBe("");
    expect(formatCertificationPeriod({ ...certificate, expiryDate: "2028-04" }, "en-US")).toBe(
      "Apr 2028",
    );
    expect(
      formatCertificationPeriod({ ...certificate, date: "2024", expiryDate: "2028" }, "en-US"),
    ).toBe("2024 – 2028");
    expect(joinMeta("Example", undefined, "", "Institute")).toBe("Example · Institute");
  });

  it.each([
    ["example.com:8443/work", "https://example.com:8443/work"],
    ["//example.com/work", "https://example.com/work"],
    ["http://example.com/work", "http://example.com/work"],
    ["mailto:resume@example.com", "mailto:resume@example.com"],
    ["tel:+15550000000", "tel:+15550000000"],
    ["file:///C:/notes.txt", undefined],
    ["data:text/plain,hello", undefined],
    ["javascript:void(0)", undefined],
    ["ms-msdt:/id", undefined],
  ])("normalizes %s to %s", (input, expected) => {
    expect(normalizeUrl(input)).toBe(expected);
  });

  it("reads only absolute web addresses as websites", () => {
    expect(readWebsite(" https://example.com ")).toBe("https://example.com");
    expect(readWebsite("example.com")).toBeUndefined();
    expect(readWebsite("mailto:resume@example.com")).toBeUndefined();
    expect(readWebsite(3)).toBeUndefined();
  });
});
