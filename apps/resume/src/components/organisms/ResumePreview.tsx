import TemplateClassic from "@/components/templates/TemplateClassic";
import TemplateMinimal from "@/components/templates/TemplateMinimal";
import TemplateModern from "@/components/templates/TemplateModern";
import TemplateSplit from "@/components/templates/TemplateSplit";
import TemplateExecutive from "@/components/templates/TemplateExecutive";
import TemplateCreative from "@/components/templates/TemplateCreative";
import TemplateCompact from "@/components/templates/TemplateCompact";
import TemplateElegant from "@/components/templates/TemplateElegant";
import TemplateTimeline from "@/components/templates/TemplateTimeline";
import TemplatePortfolio from "@/components/templates/TemplatePortfolio";
import TemplateEditorial from "@/components/templates/TemplateEditorial";
import TemplateBold from "@/components/templates/TemplateBold";
import TemplateBanner from "@/components/templates/TemplateBanner";
import TemplateGeometric from "@/components/templates/TemplateGeometric";
import TemplateNeo from "@/components/templates/TemplateNeo";
import type { ResumeData, TemplateId } from "@/types";

interface ResumePreviewProps {
  data: ResumeData;
  templateId: TemplateId;
  resumeLocale: string;
}

const templateMap = {
  modern: TemplateModern,
  classic: TemplateClassic,
  minimal: TemplateMinimal,
  split: TemplateSplit,
  executive: TemplateExecutive,
  creative: TemplateCreative,
  compact: TemplateCompact,
  elegant: TemplateElegant,
  timeline: TemplateTimeline,
  portfolio: TemplatePortfolio,
  editorial: TemplateEditorial,
  bold: TemplateBold,
  banner: TemplateBanner,
  geometric: TemplateGeometric,
  neo: TemplateNeo,
};

function hasVisibleValue(value: unknown): boolean {
  if (typeof value === "string") return Boolean(value.trim());
  if (Array.isArray(value)) return value.some(hasVisibleValue);
  return value === true;
}

function visibleEntries<T extends object>(entries?: T[]) {
  // An organization website only changes how its name is displayed.
  return entries?.filter((entry) =>
    Object.entries(entry).some(([key, value]) => key !== "website" && hasVisibleValue(value)),
  );
}

function visibleResume(data: ResumeData): ResumeData {
  return {
    ...data,
    summary: data.summary?.trim() ? data.summary : undefined,
    contact: data.contact.filter(({ value }) => value.trim()),
    experience: visibleEntries(data.experience),
    education: visibleEntries(data.education),
    skills: visibleEntries(data.skills),
    languages: visibleEntries(data.languages),
    projects: visibleEntries(data.projects),
    certifications: visibleEntries(data.certifications),
    licenses: visibleEntries(data.licenses),
    awards: visibleEntries(data.awards),
    publications: visibleEntries(data.publications),
    courses: visibleEntries(data.courses),
    volunteering: visibleEntries(data.volunteering),
    interests: data.interests?.filter((interest) => interest.trim()),
    references: visibleEntries(data.references),
    customSections: data.customSections?.map((section) => ({
      ...section,
      entries: visibleEntries(section.entries) ?? [],
    })),
  };
}

/** Renders the selected resume template inside a preview container. */
function ResumePreview({ data, templateId, resumeLocale }: ResumePreviewProps) {
  const Template = templateMap[templateId] ?? TemplateModern;

  return (
    <div className="resume-preview">
      <div
        className={`resume-preview__page resume-preview__page--${templateId}`}
        id="resume-preview"
        lang={resumeLocale}
      >
        <Template data={visibleResume(data)} resumeLocale={resumeLocale} />
      </div>
    </div>
  );
}

export default ResumePreview;
