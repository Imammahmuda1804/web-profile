import Image from "next/image";
import { isPortfolioImage } from "@/lib/portfolioImages.mjs";

export default function TechStackSection({ portfolioData, t }) {
  const categories = portfolioData.skillCategories || [];
  if (categories.length === 0) return null;
  const logos = new Map(portfolioData.techStack.filter(({ image }) => isPortfolioImage(image))
    .map(({ name, image }) => [name.toLowerCase(), image]));
  return (
    <section id="skills" className="editorial-section editorial-skills" aria-labelledby="skills-heading">
      <div className="editorial-wrap">
        <h2 id="skills-heading" className="editorial-heading">{t.skills.title}</h2>
        <div className="editorial-skills-grid">
          {categories.map((group) => (
            <section key={group.id}>
              <h3>{group.title}</h3>
              <ul>
                {group.items.map((item, index) => {
                  const image = logos.get(item.name.toLowerCase());
                  return <li key={index}>
                    {image && <Image src={image} alt="" width={19} height={19} />}
                    <span>{item.name}{item.note && <small>{item.note}</small>}</span>
                  </li>;
                })}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </section>
  );
}
