import type { Language } from "@/types";
import { joinMeta } from "@/utils/resumeFormat";

interface LanguagesSectionProps {
  entries: Language[];
  className?: string;
  nameClassName?: string;
  levelClassName?: string;
  layout?: "inline" | "columns" | "emphasized";
  separator?: string;
}

function LanguagesSection({
  className,
  entries,
  layout = "inline",
  levelClassName,
  nameClassName,
  separator = " — ",
}: LanguagesSectionProps) {
  return entries.map((entry, index) => {
    const meta = joinMeta(entry.proficiency, entry.certificate);
    const Level = layout === "emphasized" ? "strong" : "span";
    return (
      <li className={className} key={index}>
        {layout === "inline" ? (
          entry.language + (meta ? separator + meta : "")
        ) : (
          <>
            <span className={nameClassName}>{entry.language}</span>
            <Level className={levelClassName}>{meta}</Level>
          </>
        )}
      </li>
    );
  });
}

export default LanguagesSection;
