import { GitFork, Heart, Info, Tag, User } from "lucide-react";
import { useTranslation } from "react-i18next";
import ExternalLink from "@/components/atoms/ExternalLink";
import { AUTHOR, CREDITS, NOTICES_URL, REPOSITORY_URL } from "@/data/about";

/** Who made the app, which build is running, where the code is, and what it ships. */
function AboutSection() {
  const { t } = useTranslation();

  return (
    <section className="about">
      <h3 className="about__heading">
        <Info aria-hidden="true" className="icon" />
        {t("settings.about")}
      </h3>
      <dl className="about__facts">
        <div className="about__fact">
          <dt className="about__label">
            <User aria-hidden="true" className="about__icon icon icon--sm" />
            {t("settings.madeBy")}
          </dt>
          <dd className="about__value">
            <span className="about__name">{AUTHOR.name}</span>
            {AUTHOR.links.map((link) => (
              <ExternalLink href={link.href} key={link.href}>
                {link.label}
              </ExternalLink>
            ))}
          </dd>
        </div>
        <div className="about__fact">
          <dt className="about__label">
            <GitFork aria-hidden="true" className="about__icon icon icon--sm" />
            {t("settings.source")}
          </dt>
          <dd className="about__value">
            <ExternalLink href={REPOSITORY_URL}>
              {REPOSITORY_URL.replace("https://", "")}
            </ExternalLink>
          </dd>
        </div>
        <div className="about__fact">
          <dt className="about__label">
            <Tag aria-hidden="true" className="about__icon icon icon--sm" />
            {t("settings.version")}
          </dt>
          <dd className="about__value">
            <ExternalLink href={`${REPOSITORY_URL}/releases/tag/v${__APP_VERSION__}`}>
              {`v${__APP_VERSION__} (${__APP_COMMIT__})`}
            </ExternalLink>
          </dd>
        </div>
        <div className="about__fact">
          <dt className="about__label">
            <Heart aria-hidden="true" className="about__icon icon icon--sm" />
            {t("settings.credits")}
          </dt>
          <dd className="about__value">
            <ul className="about__credits">
              {CREDITS.map((credit) => (
                <li key={credit.name}>
                  <ExternalLink href={credit.href}>{credit.name}</ExternalLink>
                  <span className="about__license">{credit.license}</span>
                </li>
              ))}
            </ul>
            <ExternalLink href={NOTICES_URL}>{t("settings.allLicenses")}</ExternalLink>
          </dd>
        </div>
      </dl>
    </section>
  );
}

export default AboutSection;
