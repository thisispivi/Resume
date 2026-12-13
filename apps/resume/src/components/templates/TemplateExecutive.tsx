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

interface TemplateExecutiveProps {
  data: ResumeData;
  resumeLocale: string;
}

/** Executive resume layout with a clean single-column design for senior roles. */
function TemplateExecutive({ data, resumeLocale }: TemplateExecutiveProps) {
  const { i18n } = useTranslation();
  const t = i18n.getFixedT(resumeLocale);

  return (
    <div className="template template--executive">
      <header className="template-executive__header">
        <h1 className="template-executive__name">{data.name}</h1>
        <p className="template-executive__title">{data.jobTitle}</p>
        <div className="template-executive__contact">
          <ContactList contact={data.contact} />
          {hasPersonalDetails(data.personalDetails) ? (
            <PersonalDetailsList
              compact
              details={data.personalDetails}
              resumeLocale={resumeLocale}
            />
          ) : null}
        </div>
      </header>

      <main className="template-executive__body">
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

        <div className="template-executive__footer-grid">
          {data.skills && data.skills.length > 0 ? (
            <section className="resume-section">
              <h2 className="resume-section__title">{t("sectionTitles.skills")}</h2>
              <div className="template-executive__skills">
                <SkillsSection
                  className="template-executive__skill-row"
                  entries={data.skills}
                  itemsClassName="template-executive__skill-items"
                  layout="inline"
                  nameClassName="template-executive__skill-name"
                />
              </div>
            </section>
          ) : null}

          {data.languages && data.languages.length > 0 ? (
            <section className="resume-section">
              <h2 className="resume-section__title">{t("sectionTitles.languages")}</h2>
              <ul className="template-executive__languages">
                <LanguagesSection entries={data.languages} separator=" - " />
              </ul>
            </section>
          ) : null}
        </div>
        <ResumeExtraSections data={data} resumeLocale={resumeLocale} />
      </main>
    </div>
  );
}

export default TemplateExecutive;
