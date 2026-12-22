import { FiArrowUpRight } from "react-icons/fi";

import PortraitGallery from "@/components/portfolio/hero/PortraitGallery";
import SectionTitle from "@/components/portfolio/SectionTitle";
import ReadingPreview from "@/components/portfolio/ReadingPreview";

export default function AboutSection({ portfolioData, t, lang }) {
  const { profile, education } = portfolioData;
  const primary = education[0];
  return (
    <section id="about" className="editorial-section editorial-about" aria-labelledby="about-heading">
      <div className="editorial-wrap editorial-split">
        <div>
          <SectionTitle id="about-heading" reveal>{t.about.title}</SectionTitle>
          <div className="cover-studio">
            <PortraitGallery photo={profile.photo} name={profile.name} lang={lang} />
          </div>
        </div>
        <div className="editorial-about-content">
          <ReadingPreview text={profile.about} lang={lang} limit={300} />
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
          {portfolioData.skillCategories?.length > 0 && <a href="#skills" className="editorial-arrow-link">
            {lang === "en" ? "Explore my skills" : "Lihat keahlian"} <FiArrowUpRight aria-hidden="true" />
          </a>}
        </div>
      </div>
    </section>
  );
}
