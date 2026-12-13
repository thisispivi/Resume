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

interface TemplatePortfolioProps {
  data: ResumeData;
  resumeLocale: string;
}

/** Portfolio-style resume for design, product, tech, and project-led profiles. */
function TemplatePortfolio({ data, resumeLocale }: TemplatePortfolioProps) {
  const { i18n } = useTranslation();
  const t = i18n.getFixedT(resumeLocale);

  return (
    <div className="template template--portfolio">
      <header className="template-portfolio__hero">
        <div className="template-portfolio__identity">
          <p className="template-portfolio__eyebrow">{data.jobTitle}</p>
          <h1 className="template-portfolio__name">{data.name}</h1>
          {data.summary ? <p className="template-portfolio__summary">{data.summary}</p> : null}
        </div>
        <Avatar className="template-portfolio__avatar" name={data.name} photo={data.photo} />
      </header>

      <div className="template-portfolio__body">
        <aside className="template-portfolio__sidebar">
          {data.contact.length > 0 ? (
            <section className="template-portfolio__section">
              <h2 className="template-portfolio__section-title">{t("sectionTitles.contact")}</h2>
              <ContactList contact={data.contact} />
            </section>
          ) : null}

          {hasPersonalDetails(data.personalDetails) ? (
            <section className="template-portfolio__section">
              <h2 className="template-portfolio__section-title">{t("sectionTitles.details")}</h2>
              <PersonalDetailsList details={data.personalDetails} resumeLocale={resumeLocale} />
            </section>
          ) : null}

          {data.skills && data.skills.length > 0 ? (
            <section className="template-portfolio__section">
              <h2 className="template-portfolio__section-title">{t("sectionTitles.skills")}</h2>
              <div className="template-portfolio__skills">
                <SkillsSection
                  className="template-portfolio__skill-group"
                  entries={data.skills}
                  layout="groupedTags"
                />
              </div>
            </section>
          ) : null}

          {data.languages && data.languages.length > 0 ? (
            <section className="template-portfolio__section">
              <h2 className="template-portfolio__section-title">{t("sectionTitles.languages")}</h2>
              <ul className="template-portfolio__languages">
                <LanguagesSection entries={data.languages} layout="emphasized" />
              </ul>
            </section>
          ) : null}
        </aside>

        <main className="template-portfolio__main">
          {data.projects && data.projects.length > 0 ? (
            <section className="template-portfolio__feature">
              <h2>{t("sectionTitles.projects")}</h2>
              <div className="template-portfolio__project-grid">
                <ProjectsSection entries={data.projects} featured resumeLocale={resumeLocale} />
              </div>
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

          {data.certifications && data.certifications.length > 0 ? (
            <section className="resume-section">
              <h2 className="resume-section__title">{t("sectionTitles.certifications")}</h2>
              <CertificationsSection entries={data.certifications} resumeLocale={resumeLocale} />
            </section>
          ) : null}
          <ResumeExtraSections data={data} resumeLocale={resumeLocale} />
        </main>
      </div>
    </div>
  );
}

export default TemplatePortfolio;
