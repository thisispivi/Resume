import {
  BadgeCheck,
  BriefcaseBusiness,
  Contact,
  FolderGit2,
  GraduationCap,
  IdCard,
  Languages,
  UserRound,
  Wrench,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Fragment } from "react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import Avatar from "@/components/molecules/Avatar";
import CertificationsSection from "@/components/resume/CertificationsSection";
import ContactList from "@/components/resume/ContactList";
import EducationSection from "@/components/resume/EducationSection";
import ExperienceSection from "@/components/resume/ExperienceSection";
import LanguagesSection from "@/components/resume/LanguagesSection";
import PersonalDetailsList from "@/components/resume/PersonalDetailsList";
import ProjectsSection from "@/components/resume/ProjectsSection";
import ResumeExtraSections from "@/components/resume/ResumeExtraSections";
import SkillsSection from "@/components/resume/SkillsSection";
import type { ResumeData, TemplateLayout, TemplateOption } from "@/types";
import { hasPersonalDetails } from "@/utils/resume";

type SectionKey =
  | "profile"
  | "contact"
  | "details"
  | "experience"
  | "education"
  | "projects"
  | "certifications"
  | "skills"
  | "languages"
  | "extras";

interface Regions {
  /** Contact sits in the header as a plain list instead of a titled section. */
  hasHeaderContact: boolean;
  /** Identity (photo, name, title) opens the side column instead of a header. */
  hasAsideIdentity?: boolean;
  main: SectionKey[];
  aside?: SectionKey[];
}

const SINGLE: Regions = {
  hasHeaderContact: true,
  main: [
    "profile",
    "experience",
    "education",
    "projects",
    "certifications",
    "skills",
    "languages",
    "details",
    "extras",
  ],
};

/** Which sections each structure places in which column. */
const REGIONS: Record<TemplateLayout, Regions> = {
  single: SINGLE,
  gutter: SINGLE,
  "sidebar-left": {
    hasHeaderContact: false,
    hasAsideIdentity: true,
    aside: ["contact", "details", "skills", "languages"],
    main: ["profile", "experience", "education", "projects", "certifications", "extras"],
  },
  "sidebar-right": {
    hasHeaderContact: false,
    aside: ["contact", "details", "skills", "languages", "certifications"],
    main: ["profile", "experience", "education", "projects", "extras"],
  },
  banner: {
    hasHeaderContact: true,
    aside: ["details", "skills", "languages", "certifications"],
    main: ["profile", "experience", "education", "projects", "extras"],
  },
  columns: {
    hasHeaderContact: true,
    main: ["profile", "experience", "projects", "extras"],
    aside: ["education", "skills", "languages", "certifications", "details"],
  },
};

const SECTION_ICONS: Record<Exclude<SectionKey, "extras">, LucideIcon> = {
  profile: UserRound,
  contact: Contact,
  details: IdCard,
  experience: BriefcaseBusiness,
  education: GraduationCap,
  projects: FolderGit2,
  certifications: BadgeCheck,
  skills: Wrench,
  languages: Languages,
};

interface ResumeTemplateProps {
  data: ResumeData;
  hasSectionIcons: boolean;
  resumeLocale: string;
  template: TemplateOption;
}

/**
 * Renders any template: the layout decides where each shared section goes, and
 * the template's stylesheet (`.tpl--<id>`) decides how it looks.
 */
function ResumeTemplate({ data, hasSectionIcons, resumeLocale, template }: ResumeTemplateProps) {
  const { i18n } = useTranslation();
  const t = i18n.getFixedT(resumeLocale);
  const regions = REGIONS[template.layout];

  const section = (key: keyof typeof SECTION_ICONS, title: string, children: ReactNode) => {
    const Icon = SECTION_ICONS[key];
    return (
      <section
        className={`resume-section tpl__section tpl__section--${key}`}
        data-section={key === "profile" ? "section-basics" : `section-${key}`}
      >
        <h2 className="tpl__section-title">
          {hasSectionIcons ? (
            <Icon aria-hidden="true" className="tpl__section-icon" height={15} width={15} />
          ) : null}
          {title}
        </h2>
        {children}
      </section>
    );
  };

  const sections: Record<SectionKey, ReactNode> = {
    profile: data.summary
      ? section(
          "profile",
          t("sectionTitles.profile"),
          <p className="resume-section__body">{data.summary}</p>,
        )
      : null,
    contact: data.contact.length
      ? section("contact", t("sectionTitles.contact"), <ContactList contact={data.contact} />)
      : null,
    details: hasPersonalDetails(data.personalDetails)
      ? section(
          "details",
          t("sectionTitles.details"),
          <PersonalDetailsList details={data.personalDetails} resumeLocale={resumeLocale} />,
        )
      : null,
    experience: data.experience?.length
      ? section(
          "experience",
          t("sectionTitles.experience"),
          <ExperienceSection entries={data.experience} resumeLocale={resumeLocale} />,
        )
      : null,
    education: data.education?.length
      ? section(
          "education",
          t("sectionTitles.education"),
          <EducationSection entries={data.education} resumeLocale={resumeLocale} />,
        )
      : null,
    projects: data.projects?.length
      ? section(
          "projects",
          t("sectionTitles.projects"),
          <ProjectsSection entries={data.projects} resumeLocale={resumeLocale} />,
        )
      : null,
    certifications: data.certifications?.length
      ? section(
          "certifications",
          t("sectionTitles.certifications"),
          <CertificationsSection entries={data.certifications} resumeLocale={resumeLocale} />,
        )
      : null,
    skills: data.skills?.length
      ? section(
          "skills",
          t("sectionTitles.skills"),
          <div className={`tpl__skills tpl__skills--${template.skills}`}>
            <SkillsSection
              className="tpl__skill"
              entries={data.skills}
              itemsClassName="tpl__skill-items"
              layout={template.skills}
              nameClassName="tpl__skill-name"
            />
          </div>,
        )
      : null,
    languages: data.languages?.length
      ? section(
          "languages",
          t("sectionTitles.languages"),
          <ul className="tpl__languages">
            <LanguagesSection
              className="tpl__language"
              entries={data.languages}
              levelClassName="tpl__language-level"
              nameClassName="tpl__language-name"
            />
          </ul>,
        )
      : null,
    extras: (
      <ResumeExtraSections
        data={data}
        hasIcons={hasSectionIcons}
        resumeLocale={resumeLocale}
        titleClassName="tpl__section-title"
      />
    ),
  };

  const render = (keys: SectionKey[]) =>
    keys.map((key) => <Fragment key={key}>{sections[key]}</Fragment>);

  const identity = (
    <div className="tpl__identity" data-section="section-basics">
      {/* Every template shows an uploaded photo; without one there is no placeholder. */}
      {data.photo ? <Avatar className="tpl__avatar" name={data.name} photo={data.photo} /> : null}
      <div className="tpl__heading">
        {data.name ? <h1 className="tpl__name">{data.name}</h1> : null}
        {data.jobTitle ? <p className="tpl__title">{data.jobTitle}</p> : null}
      </div>
    </div>
  );

  const header = regions.hasAsideIdentity ? null : (
    <header className="tpl__header">
      {identity}
      {regions.hasHeaderContact && data.contact.length ? (
        <div className="tpl__contact">
          <ContactList contact={data.contact} />
        </div>
      ) : null}
    </header>
  );

  // Plain divs: landmarks here would compete with the ones of the app around the preview.
  const aside = regions.aside ? (
    <div className="tpl__aside">
      {regions.hasAsideIdentity ? identity : null}
      {render(regions.aside)}
    </div>
  ) : null;

  return (
    <div className={`template tpl tpl--${template.id} tpl--layout-${template.layout}`}>
      {header}
      <div className="tpl__body">
        {/* A left sidebar reads first; any other side column follows the main content. */}
        {regions.hasAsideIdentity ? aside : null}
        <div className="tpl__main">{render(regions.main)}</div>
        {regions.hasAsideIdentity ? null : aside}
      </div>
    </div>
  );
}

export default ResumeTemplate;
