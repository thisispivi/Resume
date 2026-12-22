import { ArrowUpRight, Code, FolderGit2, Heart, Info, UserRound } from "lucide-react";
import { useTranslation } from "react-i18next";
import ExternalLink from "@/components/atoms/ExternalLink";
import { AUTHOR, CREDITS, NOTICES_URL, REPOSITORY_URL } from "@/data/about";

const LINK_ICONS = { source: Code, githubProfile: FolderGit2, author: UserRound };

/** Who made the app, which build is running, where the code is, and what it ships. */
function AboutSection() {
  const { t } = useTranslation();

  return (
    <section className="about">
      <h3 className="about__heading">
        <Info aria-hidden="true" className="icon" />
        {t("settings.about")}
      </h3>
      <div className="about__hero">
        <img alt="" className="about__logo" src={`${import.meta.env.BASE_URL}favicon.svg`} />
        <div className="about__identity">
          <div className="about__title">
            <p className="about__name">Resume Builder</p>
            <ExternalLink
              className="about__version"
              href={`${REPOSITORY_URL}/releases/tag/v${__APP_VERSION__}`}
            >
              {`v${__APP_VERSION__} (${__APP_COMMIT__})`}
            </ExternalLink>
          </div>
          <p className="about__author">
            <img alt="" className="about__avatar" src={`${import.meta.env.BASE_URL}author.png`} />
            {t("settings.madeByName", { name: AUTHOR.name })}
          </p>
        </div>
      </div>
      <ul className="about__links">
        {AUTHOR.links.map((link) => {
          const Icon = LINK_ICONS[link.label];
          return (
            <li key={link.href}>
              <a
                aria-label={t("settings.opensInNewTab", { name: t(`settings.${link.label}`) })}
                className="about__link"
                href={link.href}
                rel="noopener noreferrer"
                target="_blank"
              >
                <Icon aria-hidden="true" className="icon icon--sm" />
                {t(`settings.${link.label}`)}
              </a>
            </li>
          );
        })}
      </ul>
      <h4 className="about__label">
        <Heart aria-hidden="true" className="icon icon--sm" />
        {t("settings.credits")}
      </h4>
      <ul className="about__credits">
        {CREDITS.map((credit) => (
          <li key={credit.name}>
            <a
              aria-label={t("settings.opensInNewTab", {
                name: `${credit.name}, ${t(`settings.creditUse.${credit.use}`)}, ${credit.license}`,
              })}
              className="about__card"
              href={credit.href}
              rel="noopener noreferrer"
              target="_blank"
            >
              <span className="about__credit">
                <strong>{credit.name}</strong>
                <small>{`${t(`settings.creditUse.${credit.use}`)} · ${credit.license}`}</small>
              </span>
              <ArrowUpRight aria-hidden="true" className="icon icon--sm" />
            </a>
          </li>
        ))}
      </ul>
      <ExternalLink href={NOTICES_URL}>{t("settings.allLicenses")}</ExternalLink>
    </section>
  );
}

export default AboutSection;
