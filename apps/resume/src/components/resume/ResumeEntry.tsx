import type { ReactNode } from "react";

interface ResumeEntryProps {
  title: string;
  subtitle?: ReactNode;
  date?: string;
  description?: string;
  children?: ReactNode;
}

function ResumeEntry({ children, date, description, subtitle, title }: ResumeEntryProps) {
  return (
    <div className="resume-entry">
      <div className="resume-entry__header">
        {title ? <h3 className="resume-entry__title">{title}</h3> : null}
        {date === undefined ? null : <span className="resume-entry__date">{date}</span>}
      </div>
      {subtitle === undefined ? null : <p className="resume-entry__subtitle">{subtitle}</p>}
      {description ? <p className="resume-entry__body">{description}</p> : null}
      {children}
    </div>
  );
}

export default ResumeEntry;
