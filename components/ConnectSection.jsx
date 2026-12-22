import { FiArrowUpRight, FiGithub, FiLinkedin, FiLink } from "react-icons/fi";

import CopyEmail from "@/components/portfolio/CopyEmail";
import SectionTitle from "@/components/portfolio/SectionTitle";

const icons = { github: FiGithub, linkedin: FiLinkedin };

export default function ConnectSection({ portfolioData, t, lang }) {
  const { profile, socialLinks = [] } = portfolioData;
  const domainStart = profile.email.lastIndexOf("@");

  return (
    <section id="connect" className="editorial-section editorial-connect" aria-labelledby="connect-heading">
      <div className="editorial-wrap editorial-contact-grid">
        <div>
          <SectionTitle id="connect-heading" reveal>{t.connect.title}</SectionTitle>
          <p className="editorial-lede">{t.connect.subtitle}</p>
        </div>
        <div className="editorial-contact-actions">
          <a className="contact-address" href={`mailto:${profile.email}`}>
            {profile.email.slice(0, domainStart)}<wbr />{profile.email.slice(domainStart)}
          </a>
          <a href={`mailto:${profile.email}`} className="portfolio-button portfolio-primary">
            {lang === "en" ? "Email me" : "Kirim email"}<FiArrowUpRight aria-hidden="true" />
          </a>
          <CopyEmail email={profile.email} lang={lang} />
          {socialLinks.filter(({ href }) => href).map(({ id, name, href }) => {
            const Icon = icons[name.toLowerCase()] || FiLink;
            return <a key={id} href={href} target="_blank" rel="noreferrer" className="portfolio-button">
              <Icon aria-hidden="true" />{name}<FiArrowUpRight aria-hidden="true" />
            </a>;
          })}
        </div>
      </div>
    </section>
  );
}
