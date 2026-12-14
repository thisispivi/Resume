import { useTranslation } from "react-i18next";
import { PERSONAL_DETAIL_FIELDS } from "@/data/resumeSections";
import type { PersonalDetails } from "@/types";

interface PersonalDetailsListProps {
  details?: PersonalDetails;
  resumeLocale: string;
  compact?: boolean;
}

/** Renders optional personal facts such as location, license, age, and availability. */
function PersonalDetailsList({ compact = false, details, resumeLocale }: PersonalDetailsListProps) {
  const { i18n } = useTranslation();
  const t = i18n.getFixedT(resumeLocale);
  const entries = PERSONAL_DETAIL_FIELDS.map(({ key, labelKey }) => ({
    key,
    label: t(labelKey),
    value: details?.[key],
  })).filter((entry) => entry.value?.trim());

  if (entries.length === 0) return null;

  return (
    <dl className={`personal-details${compact ? " personal-details--compact" : ""}`}>
      {entries.map((entry) => (
        <div className="personal-details__item" key={entry.key}>
          <dt className="personal-details__label">{entry.label}</dt>
          <dd className="personal-details__value">{entry.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export default PersonalDetailsList;
