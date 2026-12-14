import ResumeLink from "@/components/resume/ResumeLink";
import { joinMeta } from "@/utils/resumeFormat";
import { readWebsite } from "@/utils/urls";

export function formatAffiliation(
  name: string,
  website?: string,
  ...details: (string | undefined)[]
) {
  const href = readWebsite(website);
  if (!href || !name.trim()) return joinMeta(name, ...details);

  const metadata = joinMeta(...details);
  return (
    <>
      <ResumeLink href={href} inline label={name} />
      {metadata ? ` · ${metadata}` : null}
    </>
  );
}
