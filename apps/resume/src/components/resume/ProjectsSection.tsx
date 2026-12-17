import { useTranslation } from "react-i18next";
import ResumeEntry from "@/components/resume/ResumeEntry";
import ResumeHighlights from "@/components/resume/ResumeHighlights";
import ResumeLink from "@/components/resume/ResumeLink";
import ResumeTags from "@/components/resume/ResumeTags";
import type { Project } from "@/types";
import { formatPeriod } from "@/utils/resumeFormat";

interface ProjectsSectionProps {
  entries: Project[];
  resumeLocale: string;
}

function ProjectsSection({ entries, resumeLocale }: ProjectsSectionProps) {
  const { i18n } = useTranslation();
  const t = i18n.getFixedT(resumeLocale);

  return entries.map((entry, index) => {
    const date = formatPeriod(entry, resumeLocale, t);
    return (
      <ResumeEntry
        date={date}
        description={entry.description}
        key={index}
        subtitle={entry.role || undefined}
        title={entry.name}
      >
        <ResumeHighlights items={entry.highlights} />
        <ResumeTags items={entry.technologies} />
        <ResumeLink href={entry.link} />
      </ResumeEntry>
    );
  });
}

export default ProjectsSection;
