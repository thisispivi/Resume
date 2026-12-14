import { describe, expect, it } from "vitest";
import { GUIDE_STEPS } from "@/data/guideSteps";
import { buildBlankResumeData } from "@/utils/resume";

const done = (...args: Parameters<(typeof GUIDE_STEPS)[number]["isDone"]>) =>
  GUIDE_STEPS.filter((step) => step.isDone(...args)).map((step) => step.id);

describe("GUIDE_STEPS", () => {
  it("starts a blank resume with nothing done", () => {
    const progress = { hasVisitedDesign: false, hasDownloaded: false };
    expect(done(buildBlankResumeData(), progress)).toEqual([]);
  });

  it("needs real content, not empty fields, to tick a step", () => {
    const data = {
      ...buildBlankResumeData(),
      name: "Jane Doe",
      jobTitle: " ",
      contact: [{ type: "email" as const, value: "" }],
      experience: [{ company: "Hotel Aurora", position: "Receptionist" }],
    };
    expect(done(data, { hasVisitedDesign: true, hasDownloaded: false })).toEqual([
      "experience",
      "style",
    ]);
  });
});
