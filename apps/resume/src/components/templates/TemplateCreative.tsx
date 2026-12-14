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

interface TemplateCreativeProps {
  data: ResumeData;
  resumeLocale: string;
}

/** Creative resume layout with a bold banner header and colored sidebar for skills. */
function TemplateCreative({ data, resumeLocale }: TemplateCreativeProps) {
  const { i18n } = useTranslation();
  const t = i18n.getFixedT(resumeLocale);

  return (
    <div className="template template--creative">
      <header className="template-creative__banner">
        <Avatar className="template-creative__avatar" name={data.name} photo={data.photo} />
        <h1 className="template-creative__name">{data.name}</h1>
        <p className="template-creative__title">{data.jobTitle}</p>
        <div className="template-creative__contact">
          <ContactList contact={data.contact} />
        </div>
      </header>

      <div className="template-creative__body">
        <aside className="template-creative__sidebar">
          {data.skills && data.skills.length > 0 ? (
            <section className="template-creative__section">
              <h2 className="template-creative__section-title">{t("sectionTitles.skills")}</h2>
              <div className="template-creative__skills">
                <SkillsSection
                  entries={data.skills}
                  layout="groupedTags"
                  nameClassName="template-creative__skill-name"
                />
              </div>
            </section>
          ) : null}

          {hasPersonalDetails(data.personalDetails) ? (
            <section className="template-creative__section">
              <h2 className="template-creative__section-title">{t("sectionTitles.details")}</h2>
              <PersonalDetailsList details={data.personalDetails} resumeLocale={resumeLocale} />
            </section>
          ) : null}

          {data.languages && data.languages.length > 0 ? (
            <section className="template-creative__section">
              <h2 className="template-creative__section-title">{t("sectionTitles.languages")}</h2>
              <ul className="template-creative__languages">
                <LanguagesSection
                  className="template-creative__language"
                  entries={data.languages}
                  layout="columns"
                  levelClassName="template-creative__language-level"
                  nameClassName="template-creative__language-name"
                />
              </ul>
            </section>
          ) : null}
        </aside>

        <main className="template-creative__main">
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
    </div>
  );
}

export default TemplateCreative;
