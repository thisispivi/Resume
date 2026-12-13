interface ResumeLinkProps {
  href?: string;
}

function ResumeLink({ href }: ResumeLinkProps) {
  if (!href) return null;
  return (
    <a className="resume-entry__link" href={href} rel="noopener noreferrer" target="_blank">
      {href}
    </a>
  );
}

export default ResumeLink;
