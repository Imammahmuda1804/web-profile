import Link from "next/link";
import Image from "next/image";
import { FiArrowDown, FiArrowUpRight } from "react-icons/fi";
import ProjectEvidence from "./ProjectEvidence";
import SectionTitle from "@/components/portfolio/SectionTitle";
import { isPortfolioImage } from "@/lib/portfolioImages.mjs";
import { localizedPath } from "@/lib/portfolioRoutes.mjs";

export default function WorkSpotlight({ projects, lang }) {
  const en = lang === "en";
  return (
    <section id="portofolio" className="editorial-section work-stories" aria-labelledby="work-stories-title">
      <div className="editorial-wrap">
        <header className="editorial-section-header">
          <SectionTitle id="work-stories-title" reveal>{en ? "Featured projects" : "Proyek pilihan"}</SectionTitle>
          <a href="#project-index" className="portfolio-button">{en ? "Browse all projects" : "Lihat semua proyek"}<FiArrowDown aria-hidden="true" /></a>
        </header>
        <div className="work-stories-list">
          {projects.map((project) => {
            const { slug } = project;
            const url = localizedPath(`/projects/${slug}`, lang);
            const uploadedImage = project.images.find((src) => isPortfolioImage(src) && !src.startsWith("/placeholders/"));
            const image = uploadedImage || (slug === "tourism-bi-platform" ? "/images/projects/ranah-insight-comparison.webp" : null);
            const evidence = slug === "lms-pt-inovindo";
            const hasVisual = Boolean(image || evidence);
            return <article key={slug} data-project={slug} data-visual={hasVisual} className="work-story">
              <div className="work-story-copy">
                <h3>{project.featuredTitle?.trim() || project.title}</h3>
                {(project.summary || project.description) && <p>{project.summary || project.description}</p>}
                <Link href={url} className="editorial-arrow-link">
                  {en ? "Read the case study" : "Baca studi kasus"}<FiArrowUpRight aria-hidden="true" />
                </Link>
              </div>
              {hasVisual && <div className="work-story-visual">
                {image ? <Link href={url} className="work-story-screen" data-uploaded={Boolean(uploadedImage)} aria-label={project.title}>
                  {uploadedImage ? <Image src={image} alt="" fill sizes="(max-width: 760px) 92vw, 52vw" data-parallax="cover" />
                    : <Image src={image} alt="" width={1500} height={1108} sizes="(max-width: 760px) 92vw, 52vw" data-parallax="cover" />}
                </Link> : <ProjectEvidence slug={slug} lang={lang} />}
              </div>}
            </article>;
          })}
        </div>
      </div>
    </section>
  );
}
