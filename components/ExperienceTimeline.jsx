import { FiChevronDown } from "react-icons/fi";

import SectionTitle from "@/components/portfolio/SectionTitle";

export default function ExperienceTimeline({ portfolioData, t }) {
  const experiences = portfolioData.experiences || [];
  if (experiences.length === 0) return null;

  return (
    <section id="experience" className="editorial-section editorial-experience" aria-labelledby="experience-heading">
      <div className="editorial-wrap editorial-split">
        <div><SectionTitle id="experience-heading" reveal>{t.experience.title}</SectionTitle></div>
        <div className="editorial-lined-list">
          {experiences.map((item) => (
            <details className="experience-item" key={item.id} name="portfolio-experience">
              <summary>
                <span>
                  <strong data-copy-motion="title">{item.title}</strong>
                  <span className="editorial-meta">{[item.subtitle, item.date].filter(Boolean).join(" · ")}</span>
                </span>
                <FiChevronDown aria-hidden="true" />
              </summary>
              <div className="experience-copy">
                {item.bullets?.length ? <ul>
                  {item.bullets.map((point, position) => <li key={position}>{point}</li>)}
                </ul> : <p>{item.description}</p>}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
