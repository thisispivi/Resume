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

interface TemplateNeoProps {
  data: ResumeData;
  resumeLocale: string;
}

/** Neo resume layout with a gradient hero header and card-style entries. */
function TemplateNeo({ data, resumeLocale }: TemplateNeoProps) {
  const { i18n } = useTranslation();
  const t = i18n.getFixedT(resumeLocale);

  return (
    <div className="template template--neo">
      <header className="template-neo__hero">
        <Avatar className="template-neo__avatar" name={data.name} photo={data.photo} />
        <h1 className="template-neo__name">{data.name}</h1>
        <p className="template-neo__title">{data.jobTitle}</p>
        <div className="template-neo__meta">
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

      <div className="template-neo__body">
        {data.summary ? (
          <section className="template-neo__card">
            <h2 className="template-neo__card-title">{t("sectionTitles.profile")}</h2>
            <p className="resume-section__body">{data.summary}</p>
          </section>
        ) : null}

        {data.experience && data.experience.length > 0 ? (
          <section className="template-neo__card">
            <h2 className="template-neo__card-title">{t("sectionTitles.experience")}</h2>
            <ExperienceSection entries={data.experience} resumeLocale={resumeLocale} />
          </section>
        ) : null}

        <div className="template-neo__grid">
          {data.education && data.education.length > 0 ? (
            <section className="template-neo__card">
              <h2 className="template-neo__card-title">{t("sectionTitles.education")}</h2>
              <EducationSection entries={data.education} resumeLocale={resumeLocale} />
            </section>
          ) : null}

          {data.skills && data.skills.length > 0 ? (
            <section className="template-neo__card">
              <h2 className="template-neo__card-title">{t("sectionTitles.skills")}</h2>
              <div className="resume-tags">
                <SkillsSection entries={data.skills} layout="tags" />
              </div>
            </section>
          ) : null}
        </div>

        {data.projects && data.projects.length > 0 ? (
          <section className="template-neo__card">
            <h2 className="template-neo__card-title">{t("sectionTitles.projects")}</h2>
            <ProjectsSection entries={data.projects} resumeLocale={resumeLocale} />
          </section>
        ) : null}

        <ResumeExtraSections data={data} resumeLocale={resumeLocale} />

        <div className="template-neo__grid">
          {data.languages && data.languages.length > 0 ? (
            <section className="template-neo__card">
              <h2 className="template-neo__card-title">{t("sectionTitles.languages")}</h2>
              <ul className="template-neo__languages">
                <LanguagesSection entries={data.languages} />
              </ul>
            </section>
          ) : null}

          {data.certifications && data.certifications.length > 0 ? (
            <section className="template-neo__card">
              <h2 className="template-neo__card-title">{t("sectionTitles.certifications")}</h2>
              <CertificationsSection entries={data.certifications} resumeLocale={resumeLocale} />
            </section>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default TemplateNeo;
