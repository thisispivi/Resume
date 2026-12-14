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

interface TemplateModernProps {
  data: ResumeData;
  resumeLocale: string;
}

/** Modern resume layout with a colored sidebar containing avatar, contact, and skills. */
function TemplateModern({ data, resumeLocale }: TemplateModernProps) {
  const { i18n } = useTranslation();
  const t = i18n.getFixedT(resumeLocale);

  return (
    <div className="template template--modern">
      <aside className="template-modern__sidebar">
        <div className="template-modern__header">
          <Avatar className="template-modern__avatar" name={data.name} photo={data.photo} />
          <h1 className="template-modern__name">{data.name}</h1>
          <p className="template-modern__title">{data.jobTitle}</p>
        </div>

        {data.contact.length > 0 ? (
          <div className="template-modern__section">
            <h2 className="template-modern__section-title">{t("sectionTitles.contact")}</h2>
            <ContactList contact={data.contact} />
          </div>
        ) : null}

        {hasPersonalDetails(data.personalDetails) ? (
          <div className="template-modern__section">
            <h2 className="template-modern__section-title">{t("sectionTitles.details")}</h2>
            <PersonalDetailsList details={data.personalDetails} resumeLocale={resumeLocale} />
          </div>
        ) : null}

        {data.skills && data.skills.length > 0 ? (
          <div className="template-modern__section">
            <h2 className="template-modern__section-title">{t("sectionTitles.skills")}</h2>
            <div className="template-modern__skills">
              <SkillsSection
                className="template-modern__skill"
                entries={data.skills}
                itemsClassName="template-modern__skill-items"
                nameClassName="template-modern__skill-name"
              />
            </div>
          </div>
        ) : null}

        {data.languages && data.languages.length > 0 ? (
          <div className="template-modern__section">
            <h2 className="template-modern__section-title">{t("sectionTitles.languages")}</h2>
            <ul className="template-modern__languages">
              <LanguagesSection
                className="template-modern__language"
                entries={data.languages}
                layout="columns"
                levelClassName="template-modern__language-level"
                nameClassName="template-modern__language-name"
              />
            </ul>
          </div>
        ) : null}
      </aside>

      <main className="template-modern__main">
        {data.summary ? (
          <section className="resume-section">
            <h2 className="resume-section__title">{t("sectionTitles.profile")}</h2>
            <p className="resume-section__body">{data.summary}</p>
          </section>
        ) : null}

        {data.experience && data.experience.length > 0 ? (
          <section className="resume-section">
            <h2 className="resume-section__title">{t("sectionTitles.experience")}</h2>
            <ExperienceSection entries={data.experience} resumeLocale={resumeLocale} />
          </section>
        ) : null}

        {data.education && data.education.length > 0 ? (
          <section className="resume-section">
            <h2 className="resume-section__title">{t("sectionTitles.education")}</h2>
            <EducationSection entries={data.education} resumeLocale={resumeLocale} />
          </section>
        ) : null}

        {data.projects && data.projects.length > 0 ? (
          <section className="resume-section">
            <h2 className="resume-section__title">{t("sectionTitles.projects")}</h2>
            <ProjectsSection entries={data.projects} resumeLocale={resumeLocale} />
          </section>
        ) : null}

        {data.certifications && data.certifications.length > 0 ? (
          <section className="resume-section">
            <h2 className="resume-section__title">{t("sectionTitles.certifications")}</h2>
            <CertificationsSection entries={data.certifications} resumeLocale={resumeLocale} />
          </section>
        ) : null}
        <ResumeExtraSections data={data} resumeLocale={resumeLocale} />
      </main>
    </div>
  );
}

export default TemplateModern;
