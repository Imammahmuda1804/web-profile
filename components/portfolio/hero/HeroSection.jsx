import { FiArrowDown, FiArrowUpRight, FiDownload, FiMapPin } from "react-icons/fi";
import CvLinks from "./CvLinks";
import PortraitGallery from "./PortraitGallery";
import AmbientMotion from "@/components/portfolio/art/AmbientMotion";
import IdleInk from "@/components/portfolio/art/IdleInk";

const heroCopy = {
  id: {
    title: "Dari kebutuhan pengguna menjadi aplikasi yang teruji.",
    description: "Saya Imam Mahmuda, lulusan Teknologi Rekayasa Perangkat Lunak. Saya menganalisis kebutuhan, membangun aplikasi web, dan menguji fiturnya sebelum dirilis.",
    projects: "Lihat proyek",
    download: "Unduh CV",
  },
  en: {
    title: "From user needs to tested applications.",
    description: "I'm Imam Mahmuda, a Software Engineering graduate. I analyze requirements, build web applications, and test their features before release.",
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
            <AmbientMotion className="cover-kicker">
              <p className="cover-role"><IdleInk text="Web Developer & System Analyst · Padang" /></p>
            </AmbientMotion>
            <h1 className="cover-name" id="hero-name">{copy.title}</h1>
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

