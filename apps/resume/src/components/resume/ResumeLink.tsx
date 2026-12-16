import { normalizeUrl } from "@/utils/urls";

interface ResumeLinkProps {
  href?: string;
  label?: string;
  inline?: boolean;
}

function ResumeLink({ href, inline = false, label }: ResumeLinkProps) {
  if (!href?.trim()) return null;
  const className = inline ? "resume-entry__inline-link" : "resume-entry__link";
  const url = normalizeUrl(href);
  if (!url) return <span className={className}>{label ?? href}</span>;
  return (
    <a className={className} href={url} rel="noopener noreferrer" target="_blank">
      {label ?? href}
    </a>
  );
}

export default ResumeLink;
