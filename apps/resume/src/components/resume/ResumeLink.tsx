import { normalizeUrl } from "@/utils/urls";

interface ResumeLinkProps {
  href?: string;
  label?: string;
}

function ResumeLink({ href, label }: ResumeLinkProps) {
  if (!href?.trim()) return null;
  return (
    <a
      className="resume-entry__link"
      href={normalizeUrl(href)}
      rel="noopener noreferrer"
      target="_blank"
    >
      {label ?? href}
    </a>
  );
}

export default ResumeLink;
