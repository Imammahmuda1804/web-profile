import { FiArrowDown, FiArrowUpRight, FiDownload, FiMapPin } from "react-icons/fi";
import CvLinks from "./CvLinks";
import PortraitGallery from "./PortraitGallery";
import AmbientMotion from "@/components/portfolio/art/AmbientMotion";
import IdleInk from "@/components/portfolio/art/IdleInk";
import ScrollDecoration from "@/components/portfolio/art/ScrollDecoration";

const heroCopy = {
  id: {
    description: "Saya membuat dasbor Ranah Insight untuk membandingkan destinasi wisata lewat ulasan Google Maps. Saya juga menyusun 48 skenario uji untuk situs dan aplikasi selulernya.",
    projects: "Lihat proyek",
    download: "Unduh CV",
  },
  en: {
    description: "I built the Ranah Insight dashboard to help travelers compare destinations using Google Maps reviews. I also wrote 48 test scenarios for the web and mobile apps.",
    projects: "View projects",
    download: "Download CV",
  },
};

export default function HeroSection({ profile, lang, t }) {
  const roles = (profile.cvRoles || []).filter((role) => role.available && role.path && role.path !== profile.cvPath);
  const copy = heroCopy[lang];

  return (
    <section id="home" className="cover" aria-labelledby="hero-name" data-enter>
      <div className="cover-stage editorial-wrap">
        <div className="cover-intro">
          <div className="cover-reading">
            {profile.headline && <AmbientMotion className="cover-kicker">
              <p className="cover-role"><IdleInk text={profile.headline} /></p>
            </AmbientMotion>}
            <h1 className="cover-name" id="hero-name">{profile.name}</h1>
            <p className="cover-summary">{copy.description}</p>
          </div>
          <div className="cover-actions">
            <a href="#portofolio" className="portfolio-button portfolio-primary">
              {copy.projects}<FiArrowDown aria-hidden="true" />
            </a>
            {profile.cvPath && <a href={profile.cvPath} download className="portfolio-button">
              {copy.download}<FiDownload aria-hidden="true" />
            </a>}
          </div>
          {roles.length > 0 && <CvLinks roles={roles} lang={lang} />}
          <div className="cover-footer">
            <div>
              {profile.location && <span><FiMapPin aria-hidden="true" />{profile.location}</span>}
              <a href="#connect">{t.contactMe}<FiArrowUpRight aria-hidden="true" /></a>
            </div>
            <ScrollDecoration kind="circuit" />
          </div>
        </div>
        <div className="cover-studio">
          <PortraitGallery photo={profile.photo} name={profile.name} lang={lang} />
        </div>
      </div>
    </section>
  );
}

