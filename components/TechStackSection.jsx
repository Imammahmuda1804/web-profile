import Image from "next/image";
import { isPortfolioImage } from "@/lib/portfolioImages.mjs";
import SectionTitle from "@/components/portfolio/SectionTitle";
import { FiChevronDown } from "react-icons/fi";

export default function TechStackSection({ portfolioData, t }) {
  const categories = portfolioData.skillCategories || [];
  if (categories.length === 0) return null;
  const logos = new Map(portfolioData.techStack.filter(({ image }) => isPortfolioImage(image))
    .map(({ name, image }) => [name.toLowerCase(), image]));
  return (
    <section id="skills" className="editorial-section editorial-skills" aria-labelledby="skills-heading">
      <div className="editorial-wrap">
        <div className="skills-heading-row">
          <SectionTitle id="skills-heading">{t.skills.title}</SectionTitle>
        </div>
        <div className="editorial-skills-grid">
          {categories.map((group, index) => (
            <details key={group.id} name="studio-skills" data-slot={index} open={index === 0}>
              <summary>{group.title}<FiChevronDown aria-hidden="true" /></summary>
              <ul>
                {group.items.map((item, index) => {
                  const image = logos.get(item.name.toLowerCase());
                  return <li key={index}>
                    {image && <Image src={image} alt="" width={19} height={19} />}
                    <span>{item.name}{item.note && <small> ({item.note})</small>}</span>
                  </li>;
                })}
              </ul>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
