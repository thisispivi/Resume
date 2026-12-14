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
import type { ResumeData } from "@/types";

interface TemplateEditorialProps {
  data: ResumeData;
  resumeLocale: string;
}

/** Editorial resume layout with magazine-style hierarchy and dense scannable columns. */
function TemplateEditorial({ data, resumeLocale }: TemplateEditorialProps) {
  const { i18n } = useTranslation();
  const t = i18n.getFixedT(resumeLocale);

  return (
    <div className="template template--editorial">
      <header className="template-editorial__masthead">
        <div>
          <p className="template-editorial__role">{data.jobTitle}</p>
          <h1 className="template-editorial__name">{data.name}</h1>
        </div>
        <div className="template-editorial__contact">
          <ContactList contact={data.contact} />
        </div>
      </header>

      <main className="template-editorial__grid">
        <section className="template-editorial__lead">
          <h2>{t("sectionTitles.profile")}</h2>
          {data.summary ? <p>{data.summary}</p> : null}
          <PersonalDetailsList compact details={data.personalDetails} resumeLocale={resumeLocale} />
        </section>

        <section className="template-editorial__column template-editorial__column--wide">
          {data.experience && data.experience.length > 0 ? (
            <div className="resume-section">
              <h2 className="resume-section__title">{t("sectionTitles.experience")}</h2>
              <ExperienceSection entries={data.experience} resumeLocale={resumeLocale} />
            </div>
          ) : null}

          {data.projects && data.projects.length > 0 ? (
            <div className="resume-section">
              <h2 className="resume-section__title">{t("sectionTitles.projects")}</h2>
              <ProjectsSection entries={data.projects} resumeLocale={resumeLocale} />
            </div>
          ) : null}
          <ResumeExtraSections data={data} resumeLocale={resumeLocale} />
        </section>

        <aside className="template-editorial__column">
          {data.skills && data.skills.length > 0 ? (
            <section className="template-editorial__side-section">
              <h2>{t("sectionTitles.skills")}</h2>
              <SkillsSection className="template-editorial__skill" entries={data.skills} />
            </section>
          ) : null}

          {data.education && data.education.length > 0 ? (
            <section className="template-editorial__side-section">
              <h2>{t("sectionTitles.education")}</h2>
              <EducationSection
                entries={data.education}
                layout="compact"
                resumeLocale={resumeLocale}
              />
            </section>
          ) : null}

          {data.languages && data.languages.length > 0 ? (
            <section className="template-editorial__side-section">
              <h2>{t("sectionTitles.languages")}</h2>
              <ul className="template-editorial__languages">
                <LanguagesSection entries={data.languages} layout="emphasized" />
              </ul>
            </section>
          ) : null}

          {data.certifications && data.certifications.length > 0 ? (
            <section className="template-editorial__side-section">
              <h2>{t("sectionTitles.certifications")}</h2>
              <CertificationsSection
                entries={data.certifications}
                layout="compact"
                resumeLocale={resumeLocale}
              />
            </section>
          ) : null}
        </aside>
      </main>
    </div>
  );
}

export default TemplateEditorial;
