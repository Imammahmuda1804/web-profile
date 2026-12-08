import { FiArrowDown, FiArrowUpRight, FiDownload, FiMapPin } from "react-icons/fi";
import CvLinks from "./CvLinks";
import PortraitGallery from "./PortraitGallery";
import HeroTitle from "./HeroTitle";

export default function HeroSection({ profile, lang, t }) {
  const roles = (profile.cvRoles || []).filter((role) => role.available && role.path && role.path !== profile.cvPath);
  const en = lang === "en";

  return (
    <section id="home" className="cover" aria-labelledby="hero-name" data-enter>
      <div className="cover-stage editorial-wrap">
        <div className="cover-intro">
          <div className="cover-introduction">
            <p className="cover-role">{profile.headline}</p>
          </div>
          <HeroTitle name={profile.name} lang={lang} />
          <div className="cover-introduction">
            <p className="cover-summary">{profile.valueProposition}</p>
          </div>
          <div className="cover-actions">
            <a href="#portofolio" className="portfolio-button portfolio-primary">
              {en ? "Explore case studies" : "Jelajahi studi kasus"}<FiArrowDown aria-hidden="true" />
            </a>
            {profile.cvPath && <a href={profile.cvPath} download className="portfolio-button">
              {t.downloadCv}<FiDownload aria-hidden="true" />
            </a>}
            {roles.length > 0 && <CvLinks roles={roles} lang={lang} />}
          </div>
        </div>
        <div className="cover-studio">
          <PortraitGallery photo={profile.photo} name={profile.name} lang={lang} />
        </div>
        <div className="cover-footer">
          {profile.location && <span><FiMapPin aria-hidden="true" />{profile.location}</span>}
          <a href="#connect">{t.contactMe}<FiArrowUpRight aria-hidden="true" /></a>
        </div>
      </div>
    </section>
  );
}

