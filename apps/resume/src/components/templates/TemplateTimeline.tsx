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

interface TemplateTimelineProps {
  data: ResumeData;
  resumeLocale: string;
}

/** Timeline template with vertical timeline markers for experience and education entries. */
function TemplateTimeline({ data, resumeLocale }: TemplateTimelineProps) {
  const { i18n } = useTranslation();
  const t = i18n.getFixedT(resumeLocale);

  return (
    <div className="template template--timeline">
      <header className="template-timeline__header">
        <div>
          <h1 className="template-timeline__name">{data.name}</h1>
          <p className="template-timeline__title">{data.jobTitle}</p>
        </div>
        <ContactList contact={data.contact} />
        {hasPersonalDetails(data.personalDetails) ? (
          <PersonalDetailsList compact details={data.personalDetails} resumeLocale={resumeLocale} />
        ) : null}
      </header>

      {data.summary ? (
        <section className="resume-section">
          <h2 className="resume-section__title">{t("sectionTitles.profile")}</h2>
          <p className="resume-section__body">{data.summary}</p>
        </section>
      ) : null}

      {data.experience && data.experience.length > 0 ? (
        <section className="template-timeline__section">
          <h2 className="template-timeline__section-title">{t("sectionTitles.experience")}</h2>
          <div className="template-timeline__entries">
            <ExperienceSection
              entries={data.experience}
              layout="timeline"
              resumeLocale={resumeLocale}
            />
          </div>
        </section>
      ) : null}

      {data.education && data.education.length > 0 ? (
        <section className="template-timeline__section">
          <h2 className="template-timeline__section-title">{t("sectionTitles.education")}</h2>
          <div className="template-timeline__entries">
            <EducationSection
              entries={data.education}
              layout="timeline"
              resumeLocale={resumeLocale}
            />
          </div>
        </section>
      ) : null}

      {data.projects && data.projects.length > 0 ? (
        <section className="resume-section">
          <h2 className="resume-section__title">{t("sectionTitles.projects")}</h2>
          <ProjectsSection entries={data.projects} resumeLocale={resumeLocale} />
        </section>
      ) : null}

      {data.skills && data.skills.length > 0 ? (
        <section className="resume-section">
          <h2 className="resume-section__title">{t("sectionTitles.skills")}</h2>
          <div className="template-timeline__skills-grid">
            <SkillsSection entries={data.skills} layout="tags" />
          </div>
        </section>
      ) : null}

      {data.languages && data.languages.length > 0 ? (
        <section className="resume-section">
          <h2 className="resume-section__title">{t("sectionTitles.languages")}</h2>
          <ul className="template-timeline__languages">
            <LanguagesSection entries={data.languages} />
          </ul>
        </section>
      ) : null}

      {data.certifications && data.certifications.length > 0 ? (
        <section className="resume-section">
          <h2 className="resume-section__title">{t("sectionTitles.certifications")}</h2>
          <CertificationsSection entries={data.certifications} resumeLocale={resumeLocale} />
        </section>
      ) : null}

      <ResumeExtraSections data={data} resumeLocale={resumeLocale} />
    </div>
  );
}

export default TemplateTimeline;
