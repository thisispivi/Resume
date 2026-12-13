import { useTranslation } from "react-i18next";
import EducationDetails from "@/components/resume/EducationDetails";
import ResumeEntry from "@/components/resume/ResumeEntry";
import type { Education } from "@/types";
import { formatPeriod, joinMeta } from "@/utils/resumeFormat";

interface EducationSectionProps {
  entries: Education[];
  pdfLocale: string;
  layout?: "timeline" | "compact";
}

function EducationSection({ entries, layout, pdfLocale }: EducationSectionProps) {
  const { i18n } = useTranslation();
  const t = i18n.getFixedT(pdfLocale);

  return entries.map((entry, index) => (
    <ResumeEntry
      date={formatPeriod(entry, pdfLocale, t)}
      key={index}
      layout={layout}
      subtitle={joinMeta(entry.institution, entry.location)}
      title={entry.degree}
    >
      <EducationDetails education={entry} pdfLocale={pdfLocale} />
    </ResumeEntry>
  ));
}

export default EducationSection;
