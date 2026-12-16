import {
  BookOpen,
  HandHeart,
  Heart,
  LayoutList,
  Library,
  MessageSquareQuote,
  ScrollText,
  Trophy,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import CertificationsSection from "@/components/resume/CertificationsSection";
import { formatAffiliation } from "@/components/resume/formatAffiliation";
import ResumeLink from "@/components/resume/ResumeLink";
import ResumeTags from "@/components/resume/ResumeTags";
import ResumeHighlights from "@/components/resume/ResumeHighlights";
import type { ResumeData } from "@/types";
import { formatDateValue } from "@/utils/dates";
import { formatPeriod, joinMeta } from "@/utils/resumeFormat";
import { readWebsite } from "@/utils/urls";

interface ResumeExtraSectionsProps {
  data: ResumeData;
  resumeLocale: string;
  /** Lets a template pass its own section-heading class instead of the shared one. */
  titleClassName?: string;
  /** Puts an icon before each section title, like the sections templates lay out. */
  hasIcons?: boolean;
}

const ICONS: Record<string, LucideIcon> = {
  licenses: ScrollText,
  volunteering: HandHeart,
  awards: Trophy,
  publications: Library,
  courses: BookOpen,
  interests: Heart,
  references: MessageSquareQuote,
};

interface GenericEntry {
  key: string;
  title: string;
  subtitle?: ReactNode;
  date?: string;
  description?: string;
  highlights?: string[];
  link?: string;
}

/** Renders a run of generic entries; shared by every section below. */
const renderEntries = (entries: GenericEntry[]) =>
  entries.map((entry) => (
    <div className="resume-entry" key={entry.key}>
      <div className="resume-entry__header">
        <h3 className="resume-entry__title">{entry.title}</h3>
        {entry.date ? <span className="resume-entry__date">{entry.date}</span> : null}
      </div>
      {entry.subtitle ? <p className="resume-entry__subtitle">{entry.subtitle}</p> : null}
      {entry.description ? <p className="resume-entry__body">{entry.description}</p> : null}
      <ResumeHighlights items={entry.highlights} />
      <ResumeLink href={entry.link} />
    </div>
  ));

/**
 * Renders the resume sections that no template lays out by hand — volunteering,
 * awards, publications, courses, interests, references, and user-defined
 * sections. Every template appends this once, so adding a section to the data
 * model never requires touching the templates.
 */
function ResumeExtraSections({
  data,
  hasIcons = false,
  resumeLocale,
  titleClassName = "resume-section__title",
}: ResumeExtraSectionsProps) {
  const { i18n } = useTranslation();
  const t = i18n.getFixedT(resumeLocale);

  const renderSection = (title: string, key: string, children: ReactNode) => {
    const Icon = ICONS[key] ?? LayoutList;
    return (
      <section
        className="resume-section"
        data-section={key.startsWith("custom-") ? "section-custom" : `section-${key}`}
        key={key}
      >
        <h2 className={titleClassName}>
          {hasIcons ? (
            <Icon aria-hidden="true" className="tpl__section-icon" height={15} width={15} />
          ) : null}
          {title}
        </h2>
        {children}
      </section>
    );
  };

  const sections: ReactNode[] = [];

  if (data.licenses?.length) {
    sections.push(
      renderSection(
        t("sectionTitles.licenses"),
        "licenses",
        <CertificationsSection
          entries={data.licenses.map((entry) => ({ ...entry, link: readWebsite(entry.link) }))}
          resumeLocale={resumeLocale}
        />,
      ),
    );
  }

  if (data.volunteering && data.volunteering.length > 0) {
    sections.push(
      renderSection(
        t("sectionTitles.volunteering"),
        "volunteering",
        renderEntries(
          data.volunteering.map((entry, index) => ({
            key: `volunteering-${String(index)}`,
            title: entry.role,
            subtitle: formatAffiliation(entry.organization, entry.website, entry.location),
            date: formatPeriod(entry, resumeLocale, t),
            description: entry.description,
            highlights: entry.highlights,
          })),
        ),
      ),
    );
  }

  if (data.awards && data.awards.length > 0) {
    sections.push(
      renderSection(
        t("sectionTitles.awards"),
        "awards",
        renderEntries(
          data.awards.map((entry, index) => ({
            key: `award-${String(index)}`,
            title: entry.title,
            subtitle: entry.issuer,
            date: formatDateValue(entry.date, resumeLocale),
            description: entry.description,
          })),
        ),
      ),
    );
  }

  if (data.publications && data.publications.length > 0) {
    sections.push(
      renderSection(
        t("sectionTitles.publications"),
        "publications",
        renderEntries(
          data.publications.map((entry, index) => ({
            key: `publication-${String(index)}`,
            title: entry.title,
            subtitle: entry.publisher,
            date: formatDateValue(entry.date, resumeLocale),
            description: entry.description,
            link: entry.link,
          })),
        ),
      ),
    );
  }

  if (data.courses && data.courses.length > 0) {
    sections.push(
      renderSection(
        t("sectionTitles.courses"),
        "courses",
        renderEntries(
          data.courses.map((entry, index) => ({
            key: `course-${String(index)}`,
            title: entry.name,
            subtitle: entry.institution,
            date: formatDateValue(entry.date, resumeLocale),
            description: entry.description,
          })),
        ),
      ),
    );
  }

  if (data.customSections && data.customSections.length > 0) {
    data.customSections.forEach((section, sectionIndex) => {
      if (section.entries.length === 0) return;
      sections.push(
        renderSection(
          section.title,
          `custom-${String(sectionIndex)}`,
          renderEntries(
            section.entries.map((entry, index) => ({
              key: `custom-${String(sectionIndex)}-${String(index)}`,
              title: entry.title,
              subtitle: entry.subtitle,
              date: entry.date,
              description: entry.description,
              highlights: entry.highlights,
            })),
          ),
        ),
      );
    });
  }

  if (data.interests && data.interests.length > 0) {
    sections.push(
      renderSection(
        t("sectionTitles.interests"),
        "interests",
        <ResumeTags items={data.interests} />,
      ),
    );
  }

  const hasReferences = data.references && data.references.length > 0;
  if (hasReferences || data.referencesOnRequest) {
    sections.push(
      renderSection(
        t("sectionTitles.references"),
        "references",
        data.referencesOnRequest && !hasReferences ? (
          <p className="resume-section__body">{t("fieldLabels.referencesOnRequest")}</p>
        ) : (
          renderEntries(
            (data.references ?? []).map((entry, index) => ({
              key: `reference-${String(index)}`,
              title: entry.name,
              subtitle: joinMeta(entry.role, entry.organization),
              date: entry.contact,
              description: entry.note,
            })),
          )
        ),
      ),
    );
  }

  if (sections.length === 0) return null;

  return sections;
}

export default ResumeExtraSections;
