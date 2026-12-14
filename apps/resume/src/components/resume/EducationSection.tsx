import { useTranslation } from "react-i18next";
import { formatAffiliation } from "@/components/resume/formatAffiliation";
import EducationDetails from "@/components/resume/EducationDetails";
import ResumeEntry from "@/components/resume/ResumeEntry";
import type { Education } from "@/types";
import { formatPeriod } from "@/utils/resumeFormat";

interface EducationSectionProps {
  entries: Education[];
  resumeLocale: string;
}

function EducationSection({ entries, resumeLocale }: EducationSectionProps) {
  const { i18n } = useTranslation();
  const t = i18n.getFixedT(resumeLocale);

  return entries.map((entry, index) => (
    <ResumeEntry
      date={formatPeriod(entry, resumeLocale, t)}
      key={index}
      subtitle={formatAffiliation(entry.institution, entry.website, entry.location)}
      title={entry.degree}
    >
      <EducationDetails education={entry} resumeLocale={resumeLocale} />
    </ResumeEntry>
  ));
}

export default EducationSection;
