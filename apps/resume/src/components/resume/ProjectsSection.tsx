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
  featured?: boolean;
}

function ProjectsSection({ entries, featured = false, resumeLocale }: ProjectsSectionProps) {
  const { i18n } = useTranslation();
  const t = i18n.getFixedT(resumeLocale);

  return entries.map((entry, index) => {
    const date = formatPeriod(entry, resumeLocale, t);
    const highlights = <ResumeHighlights items={entry.highlights} />;
    const link = <ResumeLink href={entry.link} />;
    return featured ? (
      <article className="template-portfolio__project" key={index}>
        <span>{String(index + 1).padStart(2, "0")}</span>
        <h3>{entry.name}</h3>
        {entry.role ? <p>{entry.role}</p> : null}
        {date ? <span>{date}</span> : null}
        {entry.description ? <p>{entry.description}</p> : null}
        {highlights}
        {entry.technologies?.length ? <small>{entry.technologies.join(" / ")}</small> : null}
        {link}
      </article>
    ) : (
      <ResumeEntry
        date={date}
        description={entry.description}
        key={index}
        subtitle={entry.role || undefined}
        title={entry.name}
      >
        {highlights}
        <ResumeTags items={entry.technologies} />
        {link}
      </ResumeEntry>
    );
  });
}

export default ProjectsSection;
