import { useTranslation } from "react-i18next";
import CertificationsSection from "@/components/resume/CertificationsSection";
import EducationSection from "@/components/resume/EducationSection";
import ExperienceSection from "@/components/resume/ExperienceSection";
import LanguagesSection from "@/components/resume/LanguagesSection";
import ProjectsSection from "@/components/resume/ProjectsSection";
import SkillsSection from "@/components/resume/SkillsSection";
import Avatar from "@/components/molecules/Avatar";
import ContactList from "@/components/resume/ContactList";
import PersonalDetailsList from "@/components/resume/PersonalDetailsList";
import ResumeExtraSections from "@/components/resume/ResumeExtraSections";
import { hasPersonalDetails } from "@/utils/resume";
import type { ResumeData } from "@/types";

interface TemplateGeometricProps {
  data: ResumeData;
  resumeLocale: string;
}

/** Geometric resume layout with an angled accent shape and accent-bordered sections. */
function TemplateGeometric({ data, resumeLocale }: TemplateGeometricProps) {
  const { i18n } = useTranslation();
  const t = i18n.getFixedT(resumeLocale);

  return (
    <div className="template template--geometric">
      <div className="template-geometric__shape" />

      <header className="template-geometric__header">
        <Avatar className="template-geometric__avatar" name={data.name} photo={data.photo} />
        <h1 className="template-geometric__name">{data.name}</h1>
        <p className="template-geometric__title">{data.jobTitle}</p>
        <ContactList contact={data.contact} />
        {hasPersonalDetails(data.personalDetails) ? (
          <PersonalDetailsList compact details={data.personalDetails} resumeLocale={resumeLocale} />
        ) : null}
      </header>

      {data.summary ? (
        <section className="template-geometric__section">
          <h2 className="template-geometric__section-title">{t("sectionTitles.profile")}</h2>
          <p className="resume-section__body">{data.summary}</p>
        </section>
      ) : null}

      {data.experience && data.experience.length > 0 ? (
        <section className="template-geometric__section">
          <h2 className="template-geometric__section-title">{t("sectionTitles.experience")}</h2>
          <ExperienceSection entries={data.experience} resumeLocale={resumeLocale} />
        </section>
      ) : null}

      {data.education && data.education.length > 0 ? (
        <section className="template-geometric__section">
          <h2 className="template-geometric__section-title">{t("sectionTitles.education")}</h2>
          <EducationSection entries={data.education} resumeLocale={resumeLocale} />
        </section>
      ) : null}

      {data.skills && data.skills.length > 0 ? (
        <section className="template-geometric__section">
          <h2 className="template-geometric__section-title">{t("sectionTitles.skills")}</h2>
          <div className="resume-tags">
            <SkillsSection entries={data.skills} layout="tags" />
          </div>
        </section>
      ) : null}

      {data.projects && data.projects.length > 0 ? (
        <section className="template-geometric__section">
          <h2 className="template-geometric__section-title">{t("sectionTitles.projects")}</h2>
          <ProjectsSection entries={data.projects} resumeLocale={resumeLocale} />
        </section>
      ) : null}

      {data.languages && data.languages.length > 0 ? (
        <section className="template-geometric__section">
          <h2 className="template-geometric__section-title">{t("sectionTitles.languages")}</h2>
          <ul className="template-geometric__languages">
            <LanguagesSection entries={data.languages} />
          </ul>
        </section>
      ) : null}

      {data.certifications && data.certifications.length > 0 ? (
        <section className="template-geometric__section">
          <h2 className="template-geometric__section-title">{t("sectionTitles.certifications")}</h2>
          <CertificationsSection entries={data.certifications} resumeLocale={resumeLocale} />
        </section>
      ) : null}

      <ResumeExtraSections
        data={data}
        resumeLocale={resumeLocale}
        titleClassName="template-geometric__section-title"
      />
    </div>
  );
}

export default TemplateGeometric;
