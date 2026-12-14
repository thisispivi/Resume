import { ExternalLink as ExternalLinkIcon } from "lucide-react";
import { useTranslation } from "react-i18next";

interface ExternalLinkProps {
  children: string;
  className?: string;
  href: string;
}

/** Link that opens in a new tab, shows it with an icon, and says so to screen readers. */
function ExternalLink({ children, className = "", href }: ExternalLinkProps) {
  const { t } = useTranslation();
  return (
    <a
      aria-label={t("settings.opensInNewTab", { name: children })}
      className={`external-link ${className}`.trim()}
      href={href}
      rel="noopener noreferrer"
      target="_blank"
    >
      {children}
      <ExternalLinkIcon aria-hidden="true" className="icon icon--xs" />
    </a>
  );
}

export default ExternalLink;
