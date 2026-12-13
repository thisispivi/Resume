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

interface TemplateElegantProps {
  data: ResumeData;
  resumeLocale: string;
}

/** Elegant template with centered header, decorative line, and balanced two-column layout. */
function TemplateElegant({ data, resumeLocale }: TemplateElegantProps) {
  const { i18n } = useTranslation();
  const t = i18n.getFixedT(resumeLocale);

  return (
    <div className="template template--elegant">
      <header className="template-elegant__header">
        <h1 className="template-elegant__name">{data.name}</h1>
        <div className="template-elegant__divider" />
        <p className="template-elegant__title">{data.jobTitle}</p>
        <div className="template-elegant__contact">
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

      <div className="template-elegant__body">
        <main className="template-elegant__main">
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
          <ResumeExtraSections data={data} resumeLocale={resumeLocale} />
        </main>

        <aside className="template-elegant__side">
          {data.skills && data.skills.length > 0 ? (
            <section className="resume-section">
              <h2 className="resume-section__title">{t("sectionTitles.skills")}</h2>
              <div className="template-elegant__skills">
                <SkillsSection
                  className="template-elegant__skill"
                  entries={data.skills}
                  itemsClassName="template-elegant__skill-items"
                  nameClassName="template-elegant__skill-name"
                />
              </div>
            </section>
          ) : null}

          {data.languages && data.languages.length > 0 ? (
            <section className="resume-section">
              <h2 className="resume-section__title">{t("sectionTitles.languages")}</h2>
              <ul className="template-elegant__languages">
                <LanguagesSection
                  className="template-elegant__language"
                  entries={data.languages}
                  layout="columns"
                  levelClassName="template-elegant__language-level"
                  nameClassName="template-elegant__language-name"
                />
              </ul>
            </section>
          ) : null}

          {data.certifications && data.certifications.length > 0 ? (
            <section className="resume-section">
              <h2 className="resume-section__title">{t("sectionTitles.certifications")}</h2>
              <CertificationsSection entries={data.certifications} resumeLocale={resumeLocale} />
            </section>
          ) : null}
        </aside>
      </div>
    </div>
  );
}

export default TemplateElegant;
