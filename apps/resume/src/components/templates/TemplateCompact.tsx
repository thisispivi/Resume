import { useTranslation } from "react-i18next";
import CertificationsSection from "@/components/resume/CertificationsSection";
import EducationSection from "@/components/resume/EducationSection";
import ExperienceSection from "@/components/resume/ExperienceSection";
import LanguagesSection from "@/components/resume/LanguagesSection";
import ProjectsSection from "@/components/resume/ProjectsSection";
import SkillsSection from "@/components/resume/SkillsSection";
import ContactList from "@/components/resume/ContactList";
import PersonalDetailsList from "@/components/resume/PersonalDetailsList";
import ResumeExtraSections from "@/components/resume/ResumeExtraSections";
import { hasPersonalDetails } from "@/utils/resume";
import type { ResumeData } from "@/types";

interface TemplateCompactProps {
  data: ResumeData;
  resumeLocale: string;
}

/** Compact resume layout that maximizes content density with a narrow sidebar. */
function TemplateCompact({ data, resumeLocale }: TemplateCompactProps) {
  const { i18n } = useTranslation();
  const t = i18n.getFixedT(resumeLocale);

  return (
    <div className="template template--compact">
      <aside className="template-compact__sidebar">
        <div className="template-compact__header">
          <h1 className="template-compact__name">{data.name}</h1>
          <p className="template-compact__title">{data.jobTitle}</p>
        </div>

        {data.contact.length > 0 ? (
          <div className="template-compact__section">
            <h2 className="template-compact__section-title">{t("sectionTitles.contact")}</h2>
            <ContactList contact={data.contact} />
          </div>
        ) : null}

        {hasPersonalDetails(data.personalDetails) ? (
          <div className="template-compact__section">
            <h2 className="template-compact__section-title">{t("sectionTitles.details")}</h2>
            <PersonalDetailsList details={data.personalDetails} resumeLocale={resumeLocale} />
          </div>
        ) : null}

        {data.skills && data.skills.length > 0 ? (
          <div className="template-compact__section">
            <h2 className="template-compact__section-title">{t("sectionTitles.skills")}</h2>
            <div className="template-compact__skills">
              <SkillsSection
                className="template-compact__skill"
                entries={data.skills}
                itemsClassName="template-compact__skill-items"
                nameClassName="template-compact__skill-name"
              />
            </div>
          </div>
        ) : null}

        {data.languages && data.languages.length > 0 ? (
          <div className="template-compact__section">
            <h2 className="template-compact__section-title">{t("sectionTitles.languages")}</h2>
            <ul className="template-compact__languages">
              <LanguagesSection
                className="template-compact__language"
                entries={data.languages}
                layout="columns"
                levelClassName="template-compact__language-level"
                nameClassName="template-compact__language-name"
              />
            </ul>
          </div>
        ) : null}
      </aside>

      <main className="template-compact__main">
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

export default TemplateCompact;
