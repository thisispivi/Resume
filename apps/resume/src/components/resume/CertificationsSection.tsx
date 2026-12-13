import ResumeEntry from "@/components/resume/ResumeEntry";
import type { Certification } from "@/types";
import { formatCertificationPeriod, joinMeta } from "@/utils/resumeFormat";

interface CertificationsSectionProps {
  entries: Certification[];
  pdfLocale: string;
  layout?: "compact" | "stacked";
}

function CertificationsSection({ entries, layout, pdfLocale }: CertificationsSectionProps) {
  return entries.map((entry, index) => (
    <ResumeEntry
      date={formatCertificationPeriod(entry, pdfLocale) || undefined}
      key={index}
      layout={layout}
      subtitle={joinMeta(entry.issuer, entry.credentialId)}
      title={entry.name}
    />
  ));
}

export default CertificationsSection;
