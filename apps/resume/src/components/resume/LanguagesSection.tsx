import type { Language } from "@/types";
import { joinMeta } from "@/utils/resumeFormat";

interface LanguagesSectionProps {
  entries: Language[];
  className?: string;
  nameClassName?: string;
  levelClassName?: string;
}

function LanguagesSection({
  className,
  entries,
  levelClassName,
  nameClassName,
}: LanguagesSectionProps) {
  return entries.map((entry, index) => (
    <li className={className} key={index}>
      <span className={nameClassName}>{entry.language}</span>
      <span className={levelClassName}>{joinMeta(entry.proficiency, entry.certificate)}</span>
    </li>
  ));
}

export default LanguagesSection;
