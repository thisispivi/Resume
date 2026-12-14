import italy from "circle-flags/flags/it.svg";
import unitedStates from "circle-flags/flags/us.svg";

const FLAGS: Record<string, string> = {
  "en-US": unitedStates,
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
