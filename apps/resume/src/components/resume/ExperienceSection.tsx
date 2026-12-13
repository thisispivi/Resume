import { useTranslation } from "react-i18next";
import ResumeEntry from "@/components/resume/ResumeEntry";
import ResumeHighlights from "@/components/resume/ResumeHighlights";
import type { Experience } from "@/types";
import { formatPeriod, joinMeta } from "@/utils/resumeFormat";

interface ExperienceSectionProps {
  entries: Experience[];
  pdfLocale: string;
  layout?: "timeline";
}

function ExperienceSection({ entries, layout, pdfLocale }: ExperienceSectionProps) {
  const { i18n } = useTranslation();
  const t = i18n.getFixedT(pdfLocale);

  return entries.map((entry, index) => (
    <ResumeEntry
      date={formatPeriod(entry, pdfLocale, t)}
      description={entry.description}
      key={index}
      layout={layout}
      subtitle={joinMeta(entry.company, entry.location, entry.employmentType)}
      title={entry.position}
    >
      <ResumeHighlights items={entry.highlights} />
    </ResumeEntry>
  ));
}

export default ExperienceSection;
