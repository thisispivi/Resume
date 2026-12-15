import italy from "circle-flags/flags/it.svg";
import unitedKingdom from "circle-flags/flags/gb.svg";

const FLAGS: Record<string, string> = {
  "en-US": unitedKingdom,
  "it-IT": italy,
};

interface FlagProps {
  locale: string;
}

/** Round flag for a language. Decorative: the language name sits next to it. */
function Flag({ locale }: FlagProps) {
  const src = FLAGS[locale];
  return src ? <img alt="" className="flag" height={16} src={src} width={16} /> : null;
}

export default Flag;
