import { Fragment } from "react";
import ResumeTags from "@/components/resume/ResumeTags";
import type { SkillCategory } from "@/types";

interface SkillsSectionProps {
  entries: SkillCategory[];
  className?: string;
  nameClassName?: string;
  itemsClassName?: string;
  layout?: "grouped" | "inline" | "tags" | "groupedTags";
}

function SkillsSection({
  className,
  entries,
  itemsClassName,
  layout = "grouped",
  nameClassName,
}: SkillsSectionProps) {
  return entries.map(({ category, items }, index) => {
    if (layout === "tags") {
      return (
        <Fragment key={index}>
          {category ? <strong className="resume-tag">{category}</strong> : null}
          {items.map((item, itemIndex) => (
            <span className="resume-tag" key={itemIndex}>
              {item}
            </span>
          ))}
        </Fragment>
      );
    }
    if (layout === "inline") {
      return (
        <p className={className} key={index}>
          {category ? (
            <>
              <span className={nameClassName}>{category}:</span>{" "}
            </>
          ) : null}
          <span className={itemsClassName}>{items.join(", ")}</span>
        </p>
      );
    }
    return (
      <div className={className} key={index}>
        {category ? <h3 className={nameClassName}>{category}</h3> : null}
        {layout === "groupedTags" ? (
          <ResumeTags items={items} />
        ) : (
          <p className={itemsClassName}>{items.join(", ")}</p>
        )}
      </div>
    );
  });
}

export default SkillsSection;
