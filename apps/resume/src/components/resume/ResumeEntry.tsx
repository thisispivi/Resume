import type { ReactNode } from "react";

interface ResumeEntryProps {
  title: string;
  subtitle?: ReactNode;
  date?: string;
  description?: string;
  children?: ReactNode;
  layout?: "default" | "timeline" | "stacked" | "compact";
}

function ResumeEntry({
  children,
  date,
  description,
  layout = "default",
  subtitle,
  title,
}: ResumeEntryProps) {
  const entryClass = layout === "timeline" ? "template-timeline__entry" : "resume-entry";
  const prefix = layout === "timeline" ? "template-timeline__entry-" : "resume-entry__";
  const compact = layout === "compact";
  const heading = title ? (
    <h3 className={compact ? undefined : prefix + "title"}>{title}</h3>
  ) : null;
  const period =
    date === undefined ? null : (
      <span className={compact ? undefined : prefix + "date"}>{date}</span>
    );
  const detail =
    subtitle === undefined ? null : (
      <p className={compact ? undefined : prefix + "subtitle"}>{subtitle}</p>
    );

  return (
    <div className={compact ? "template-editorial__mini-entry" : entryClass}>
      {compact || layout === "stacked" ? (
        <>
          {heading}
          {detail}
          {period}
        </>
      ) : (
        <>
          <div className="resume-entry__header">
            {heading}
            {period}
          </div>
          {detail}
        </>
      )}
      {description ? <p className={prefix + "body"}>{description}</p> : null}
      {children}
    </div>
  );
}

export default ResumeEntry;
