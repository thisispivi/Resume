import { useTranslation } from "react-i18next";
import ResumeEntry from "@/components/resume/ResumeEntry";
import ResumeLink from "@/components/resume/ResumeLink";
import type { Certification } from "@/types";
import { formatCertificationPeriod, joinMeta } from "@/utils/resumeFormat";

interface CertificationsSectionProps {
  entries: Certification[];
  resumeLocale: string;
}

function CertificationsSection({ entries, resumeLocale }: CertificationsSectionProps) {
  const { i18n } = useTranslation();
  const t = i18n.getFixedT(resumeLocale);

  return entries.map((entry, index) => (
    <ResumeEntry
      date={formatCertificationPeriod(entry, resumeLocale) || undefined}
      key={index}
      subtitle={joinMeta(entry.issuer, entry.credentialId)}
      title={entry.name}
    >
      <ResumeLink href={entry.link} label={t("fieldLabels.credentialLink")} />
    </ResumeEntry>
  ));
}

export default CertificationsSection;
