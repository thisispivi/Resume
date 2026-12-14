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

interface TemplateSplitProps {
  data: ResumeData;
  resumeLocale: string;
}

/** Split resume layout with a side panel for profile and skills alongside a main content area. */
function TemplateSplit({ data, resumeLocale }: TemplateSplitProps) {
  const { i18n } = useTranslation();
  const t = i18n.getFixedT(resumeLocale);

  return (
    <div className="template template--split">
      <aside className="template-split__side">
        <Avatar className="template-split__avatar" name={data.name} photo={data.photo} />
        <h1 className="template-split__name">{data.name}</h1>
        <p className="template-split__title">{data.jobTitle}</p>
        <ContactList contact={data.contact} />

        {hasPersonalDetails(data.personalDetails) ? (
          <section className="template-split__section">
            <h2 className="template-split__section-title">{t("sectionTitles.details")}</h2>
            <PersonalDetailsList details={data.personalDetails} resumeLocale={resumeLocale} />
          </section>
        ) : null}

        {data.summary ? (
          <section className="template-split__section">
            <h2 className="template-split__section-title">{t("sectionTitles.profile")}</h2>
            <p className="template-split__summary">{data.summary}</p>
          </section>
        ) : null}

        {data.skills && data.skills.length > 0 ? (
          <section className="template-split__section">
            <h2 className="template-split__section-title">{t("sectionTitles.skills")}</h2>
            <div className="template-split__skills">
              <SkillsSection
                entries={data.skills}
                itemsClassName="template-split__skill-items"
                nameClassName="template-split__skill-name"
              />
            </div>
          </section>
        ) : null}
      </aside>

      <main className="template-split__main">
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

        {data.languages && data.languages.length > 0 ? (
          <section className="resume-section">
            <h2 className="resume-section__title">{t("sectionTitles.languages")}</h2>
            <ul className="template-split__languages">
              <LanguagesSection entries={data.languages} separator=" - " />
            </ul>
          </section>
        ) : null}
        <ResumeExtraSections data={data} resumeLocale={resumeLocale} />
      </main>
    </div>
  );
}

export default TemplateSplit;
