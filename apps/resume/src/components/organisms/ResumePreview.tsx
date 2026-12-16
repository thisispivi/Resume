import ResumeTemplate from "@/components/templates/ResumeTemplate";
import { RESUME_PREVIEW_ID } from "@/data/resumePage";
import { TEMPLATE_OPTIONS } from "@/data/templates";
import type { ResumeData, TemplateId } from "@/types";

interface ResumePreviewProps {
  data: ResumeData;
  /** The reader's choice; null keeps what the template does by default. */
  sectionIcons: boolean | null;
  templateId: TemplateId;
  resumeLocale: string;
}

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
function ResumePreview({ data, sectionIcons, templateId, resumeLocale }: ResumePreviewProps) {
  const template =
    TEMPLATE_OPTIONS.find((option) => option.id === templateId) ?? TEMPLATE_OPTIONS[0];

  return (
    <div className="resume-preview">
      <div
        className={`resume-preview__page resume-preview__page--${templateId}`}
        id={RESUME_PREVIEW_ID}
        lang={resumeLocale}
      >
        <ResumeTemplate
          data={visibleResume(data)}
          hasSectionIcons={sectionIcons ?? template.hasSectionIcons ?? false}
          resumeLocale={resumeLocale}
          template={template}
        />
      </div>
    </div>
  );
}

export default ResumePreview;
