interface ResumeTagsProps {
  items?: string[];
}

function ResumeTags({ items }: ResumeTagsProps) {
  if (!items?.length) return null;
  return (
    <div className="resume-tags">
      {items.map((item, index) => (
        <span className="resume-tag" key={index}>
          {item}
        </span>
      ))}
    </div>
  );
}

export default ResumeTags;
