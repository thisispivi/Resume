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

interface TemplateBoldProps {
  data: ResumeData;
  resumeLocale: string;
}

/** Bold resume layout with oversized editorial type and a heavy accent rule. */
function TemplateBold({ data, resumeLocale }: TemplateBoldProps) {
  const { i18n } = useTranslation();
  const t = i18n.getFixedT(resumeLocale);

  return (
    <div className="template template--bold">
      <header className="template-bold__header">
        <h1 className="template-bold__name">{data.name}</h1>
        <p className="template-bold__title">{data.jobTitle}</p>
        <div className="template-bold__rule" />
        <div className="template-bold__meta">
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

      <div className="template-bold__footer-grid">
        {data.skills && data.skills.length > 0 ? (
          <section className="resume-section">
            <h2 className="resume-section__title">{t("sectionTitles.skills")}</h2>
            <div className="resume-tags">
              <SkillsSection entries={data.skills} layout="tags" />
            </div>
          </section>
        ) : null}

        {data.languages && data.languages.length > 0 ? (
          <section className="resume-section">
            <h2 className="resume-section__title">{t("sectionTitles.languages")}</h2>
            <ul className="template-bold__languages">
              <LanguagesSection entries={data.languages} />
            </ul>
          </section>
        ) : null}
      </div>
    </div>
  );
}

export default TemplateBold;
