import type { TFunction } from "i18next";
import type { Certification, DateRange } from "@/types";
import { formatDateRange, formatDateValue } from "@/utils/dates";

/**
 * Formats an entry's start/end dates for a resume template, using the resume's
 * own locale for both the month names and the "Present" label.
 */
export function formatPeriod(range: DateRange, locale: string, t: TFunction): string {
  return formatDateRange(range, locale, t("fieldLabels.present"));
}

/** Formats a certification's issue date, extended with its expiry when present. */
export function formatCertificationPeriod(certification: Certification, locale: string): string {
  const issued = formatDateValue(certification.date, locale);
  const expires = formatDateValue(certification.expiryDate, locale);
  if (issued && expires) return `${issued} – ${expires}`;
  return issued || expires;
}

/**
 * Joins the secondary facts of an entry into one subtitle line, e.g.
 * "Acme Corp. · Berlin, Germany · Full-time". Empty parts are dropped.
 */
export function joinMeta(...parts: (string | undefined)[]): string {
  return parts.filter(Boolean).join(" · ");
}
