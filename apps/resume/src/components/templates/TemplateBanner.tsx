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

interface TemplateBannerProps {
  data: ResumeData;
  pdfLocale: string;
}

/** Banner resume layout with a full-width colored header band and a slim sidebar. */
function TemplateBanner({ data, pdfLocale }: TemplateBannerProps) {
  const { i18n } = useTranslation();
  const t = i18n.getFixedT(pdfLocale);

  return (
    <div className="template template--banner">
      <header className="template-banner__header">
        <Avatar className="template-banner__avatar" name={data.name} photo={data.photo} />
        <div>
          <h1 className="template-banner__name">{data.name}</h1>
          <p className="template-banner__title">{data.jobTitle}</p>
        </div>
        <div className="template-banner__meta">
          <ContactList contact={data.contact} />
          {hasPersonalDetails(data.personalDetails) ? (
            <PersonalDetailsList compact details={data.personalDetails} pdfLocale={pdfLocale} />
          ) : null}
        </div>
      </header>

      <div className="template-banner__body">
        <aside className="template-banner__side">
          {data.skills && data.skills.length > 0 ? (
            <section className="template-banner__section">
              <h2 className="template-banner__section-title">{t("sectionTitles.skills")}</h2>
              <div className="template-banner__skills">
                <SkillsSection
                  entries={data.skills}
                  itemsClassName="template-banner__skill-items"
                  nameClassName="template-banner__skill-name"
                />
              </div>
            </section>
          ) : null}

          {data.languages && data.languages.length > 0 ? (
            <section className="template-banner__section">
              <h2 className="template-banner__section-title">{t("sectionTitles.languages")}</h2>
              <ul className="template-banner__languages">
                <LanguagesSection
                  className="template-banner__language"
                  entries={data.languages}
                  layout="columns"
                />
              </ul>
            </section>
          ) : null}

          {data.certifications && data.certifications.length > 0 ? (
            <section className="template-banner__section">
              <h2 className="template-banner__section-title">
                {t("sectionTitles.certifications")}
              </h2>
              <CertificationsSection
                entries={data.certifications}
                layout="stacked"
                pdfLocale={pdfLocale}
              />
            </section>
          ) : null}
        </aside>

        <main className="template-banner__main">
          {data.summary ? (
            <section className="resume-section">
              <h2 className="resume-section__title">{t("sectionTitles.profile")}</h2>
              <p className="resume-section__body">{data.summary}</p>
            </section>
          ) : null}

          {data.experience && data.experience.length > 0 ? (
            <section className="resume-section">
              <h2 className="resume-section__title">{t("sectionTitles.experience")}</h2>
              <ExperienceSection entries={data.experience} pdfLocale={pdfLocale} />
            </section>
          ) : null}

          {data.education && data.education.length > 0 ? (
            <section className="resume-section">
              <h2 className="resume-section__title">{t("sectionTitles.education")}</h2>
              <EducationSection entries={data.education} pdfLocale={pdfLocale} />
            </section>
          ) : null}

          {data.projects && data.projects.length > 0 ? (
            <section className="resume-section">
              <h2 className="resume-section__title">{t("sectionTitles.projects")}</h2>
              <ProjectsSection entries={data.projects} pdfLocale={pdfLocale} />
            </section>
          ) : null}
          <ResumeExtraSections data={data} pdfLocale={pdfLocale} />
        </main>
      </div>
    </div>
  );
}

export default TemplateBanner;
