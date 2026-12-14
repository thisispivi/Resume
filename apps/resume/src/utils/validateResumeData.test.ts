import { describe, expect, it } from "vitest";
import { buildResumeTemplate } from "@/utils/resume";
import { validateResumeDataMap } from "@/utils/validateResumeData";

describe("validateResumeDataMap", () => {
  it("accepts the starter document and skips its annotation keys", () => {
    const template = buildResumeTemplate();
    const result = validateResumeDataMap(template);
    expect(result.errors).toEqual([]);
    expect(Object.keys(result.data ?? {})).toEqual(["en-US"]);
    expect(result.data?.["en-US"]).toMatchObject({
      name: "Jane Doe",
      certifications: [{ link: "https://www.credly.com/badges/example" }],
      licenses: [{ name: "Forklift operator licence", expiryDate: "2029-06" }],
      personalDetails: { shiftAvailability: "Weekends", travelAvailability: "Regional travel" },
      customSections: [{ title: "Speaking", entries: [{ title: "Talk title" }] }],
    });
    expect(result.data?.["en-US"]?.contact).toContainEqual({
      type: "email",
      value: "jane.doe@example.com",
    });
    expect(result.data?.["en-US"]).not.toHaveProperty("_comment");
  });

  it("converts supported contacts in legacy objects and migrates legacy duration", () => {
    const result = validateResumeDataMap({
      "it-IT": {
        name: "Example",
        contact: { email: "resume@example.com", phone: 12345, location: "Old unsupported key" },
        experience: [{ company: "Example Studio", duration: "07/2022 - in corso" }],
        projects: [{ name: "Example Project", duration: "2018 — 2020" }],
        education: [{ startDate: "2021-11", duration: "2019 - present" }],
      },
    });

    expect(result.errors).toEqual([]);
    expect(result.data?.["it-IT"]).toMatchObject({
      contact: [
        { type: "email", value: "resume@example.com" },
        { type: "phone", value: "12345" },
      ],
      experience: [{ startDate: "2022-07", isCurrent: true }],
      projects: [{ startDate: "2018", endDate: "2020" }],
      education: [{ startDate: "2021-11" }],
    });
    expect(result.data?.["it-IT"].education?.[0].isCurrent).toBeUndefined();
    expect(result.data?.["it-IT"].licenses).toBeUndefined();
  });

  it.each([null, [], 42, "not a resume", {}, { _comment: "annotation only" }, { en: [] }])(
    "rejects a malformed document: %j",
    (payload) => {
      const result = validateResumeDataMap(payload);
      expect(result.errors.length).toBeGreaterThan(0);
      expect(result.data).toBeUndefined();
    },
  );

  it("rejects a malformed locale without returning a partial document", () => {
    const result = validateResumeDataMap({ "en-US": {}, en_US: {} });
    expect(result.hasInvalidLocale).toBe(true);
    expect(result.data).toBeUndefined();
  });

  it("keeps valid organization websites and ignores invalid or absent ones", () => {
    const result = validateResumeDataMap({
      en: {
        experience: [
          { company: "Example Studio", website: " https://studio.example.com/about " },
          { company: "Legacy Studio" },
          { company: "Invalid Studio", website: "https://" },
        ],
        education: [{ institution: "Example College", website: "http://college.example.com" }],
        volunteering: [
          { organization: "Example Group", website: "https://community.example.com" },
          { organization: "Email only", website: "mailto:team@example.com" },
          { organization: "Nonstring", website: 42 },
          { organization: "Relative URL", website: "//example.com" },
        ],
      },
    });

    expect(result.errors).toEqual([]);
    expect(result.data?.en.experience).toMatchObject([
      { company: "Example Studio", website: "https://studio.example.com/about" },
      { company: "Legacy Studio", website: undefined },
      { company: "Invalid Studio", website: undefined },
    ]);
    expect(result.data?.en.education?.[0].website).toBe("http://college.example.com");
    expect(result.data?.en.volunteering?.map(({ website }) => website)).toEqual([
      "https://community.example.com",
      undefined,
      undefined,
      undefined,
    ]);
  });

  it("keeps salvageable fields from messy input and drops malformed fields", () => {
    const result = validateResumeDataMap({
      en: {
        name: false,
        summary: { text: "invalid" },
        contact: [{ type: "website", value: "example.com" }, { type: "unknown", value: "x" }, null],
        education: [null, { degree: "Example Degree", grades: 100, unsupportedField: "x" }],
        skills: [{ category: "Engineering", items: ["Testing", null, 2, {}] }],
        referencesOnRequest: "yes",
      },
    });
    expect(result.errors).toEqual([]);
    expect(result.data?.en).toMatchObject({
      name: "",
      jobTitle: "",
      contact: [{ type: "website", value: "example.com" }],
      education: [{ degree: "Example Degree", grades: "100" }],
      skills: [{ category: "Engineering", items: ["Testing", "2"] }],
    });
    expect(result.data?.en.summary).toBeUndefined();
    expect(result.data?.en.referencesOnRequest).toBeUndefined();
    expect(result.data?.en.education?.[0]).not.toHaveProperty("unsupportedField");
  });
});
