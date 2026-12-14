import { useTranslation } from "react-i18next";
import { formatAffiliation } from "@/components/resume/formatAffiliation";
import ResumeEntry from "@/components/resume/ResumeEntry";
import ResumeHighlights from "@/components/resume/ResumeHighlights";
import ResumeTags from "@/components/resume/ResumeTags";
import type { Experience } from "@/types";
import { formatPeriod } from "@/utils/resumeFormat";

interface ExperienceSectionProps {
  entries: Experience[];
  resumeLocale: string;
}

function ExperienceSection({ entries, resumeLocale }: ExperienceSectionProps) {
  const { i18n } = useTranslation();
  const t = i18n.getFixedT(resumeLocale);

  return entries.map((entry, index) => (
    <ResumeEntry
      date={formatPeriod(entry, resumeLocale, t)}
      description={entry.description}
      key={index}
      subtitle={formatAffiliation(
        entry.company,
        entry.website,
        entry.location,
        entry.employmentType,
        entry.industry,
      )}
      title={entry.position}
    >
      <ResumeHighlights items={entry.highlights} />
      {entry.technologies?.some((technology) => technology.trim()) ? (
        <div>
          <p className="resume-entry__detail">{t("fieldLabels.workTools")}</p>
          <ResumeTags items={entry.technologies} />
        </div>
      ) : null}
    </ResumeEntry>
  ));
}

export default ExperienceSection;
