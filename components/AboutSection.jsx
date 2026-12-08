import { FiArrowUpRight } from "react-icons/fi";

import Image from "next/image";
import { portraits } from "@/lib/portfolioPortraits.mjs";
import SectionTitle from "@/components/portfolio/SectionTitle";

export default function AboutSection({ portfolioData, t, lang }) {
  const { profile, education } = portfolioData;
  const primary = education[0];
  const officePortrait = portraits.find((portrait) => portrait.placement === "about");
  return (
    <section id="about" className="editorial-section editorial-about" aria-labelledby="about-heading">
      <div className="editorial-wrap editorial-split">
        <div>
          <SectionTitle id="about-heading" reveal>{t.about.title}</SectionTitle>
          {officePortrait && <div className="about-portrait">
            <Image src={officePortrait.src} alt={`${profile.name} · ${officePortrait[lang]}`} fill
              sizes="(max-width: 420px) calc(100vw - 36px), 368px" data-parallax="office" />
          </div>}
        </div>
        <div className="editorial-about-content">
          <div className="about-prose">
            {profile.about?.split(/\r?\n\s*\r?\n/).filter(Boolean).map((paragraph, index) => <p key={index} data-copy-motion="body">{paragraph}</p>)}
          </div>
          <dl className="editorial-about-facts">
            {primary && <div>
              <dt>{t.about.educationLabel}</dt>
              <dd>{primary.institution}</dd>
              <dd>{primary.major}</dd>
              <dd>{primary.period}{primary.gpa && ` · ${t.about.gpaLabel} ${primary.gpa}`}</dd>
            </div>}
            {profile.focusAreas?.length > 0 && <div>
              <dt>{t.about.focusLabel}</dt>
              {profile.focusAreas.map((item) => <dd key={item}>{item}</dd>)}
            </div>}
          </dl>
          <a href="#skills" className="editorial-arrow-link">
            {lang === "en" ? "Explore my skills" : "Lihat keahlian"} <FiArrowUpRight aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
