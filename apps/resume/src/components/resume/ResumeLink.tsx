import { normalizeUrl } from "@/utils/urls";

interface ResumeLinkProps {
  href?: string;
  label?: string;
  inline?: boolean;
}

function ResumeLink({ href, inline = false, label }: ResumeLinkProps) {
  if (!href?.trim()) return null;
  return (
    <a
      className={inline ? "resume-entry__inline-link" : "resume-entry__link"}
      href={normalizeUrl(href)}
      rel="noopener noreferrer"
      target="_blank"
    >
      {label ?? href}
    </a>
  );
}

export default ResumeLink;
