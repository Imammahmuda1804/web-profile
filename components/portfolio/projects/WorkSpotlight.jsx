import Link from "next/link";
import Image from "next/image";
import { FiArrowDown, FiArrowUpRight } from "react-icons/fi";
import ProjectEvidence from "./ProjectEvidence";
import SectionTitle from "@/components/portfolio/SectionTitle";
import { localizedPath } from "@/lib/portfolioRoutes.mjs";

export const spotlightCases = [
  { slug: "tourism-bi-platform", id: "Membaca ribuan ulasan wisata", en: "Making sense of thousands of reviews" },
  { slug: "lms-pt-inovindo", id: "Dari katalog kelas ke ruang belajar", en: "From course catalog to classroom" },
];

export default function WorkSpotlight({ projects, lang }) {
  const entries = spotlightCases.flatMap((entry) => {
    const project = projects.find(({ slug }) => slug === entry.slug);
    return project ? [{ ...entry, project }] : [];
  });
  if (!entries.length) return null;
  const en = lang === "en";
  const heading = entries.length === 1 ? (en ? "Featured case study" : "Studi kasus pilihan")
    : (en ? "Two projects, up close" : "Dua proyek pilihan");

  return (
    <section id="portofolio" className="editorial-section work-stories" aria-labelledby="work-stories-title">
      <div className="editorial-wrap">
        <header className="editorial-section-header">
          <div>
            <SectionTitle id="work-stories-title" reveal>{heading}</SectionTitle>
            {entries.length > 1 && <p className="editorial-lede">{en
              ? "A review analysis platform and an online classroom. See what I built, how I tested it, and what the results showed."
              : "Sistem analisis ulasan wisata dan platform kelas daring. Lihat apa yang saya bangun, bagaimana saya mengujinya, dan hasilnya."}</p>}
          </div>
          <a href="#project-index" className="portfolio-button">{en ? "Browse all projects" : "Lihat semua proyek"}<FiArrowDown aria-hidden="true" /></a>
        </header>
        <div className="work-stories-list">
          {entries.map(({ slug, project, ...headline }) => (
            <article key={slug} className="work-story">
              <div className="work-story-copy">
                <h3>{headline[lang]}</h3>
                <p>{project.summary || project.description}</p>
                <Link href={localizedPath("/projects/" + slug, lang)} className="editorial-arrow-link">
                  {en ? "Read the " + (slug === "tourism-bi-platform" ? "tourism case study" : "LMS case study")
                    : "Baca studi kasus " + (slug === "tourism-bi-platform" ? "wisata" : "LMS")}
                  <FiArrowUpRight aria-hidden="true" />
                </Link>
              </div>
              <div className="work-story-visual">
                {slug === "tourism-bi-platform" ? <Link href={localizedPath("/projects/" + slug, lang)} className="work-story-screen">
                  <Image src="/images/projects/ranah-insight-comparison.webp"
                    alt={en ? "Ranah Insight comparison screen showing two destinations side by side" : "Layar Ranah Insight yang menampilkan dua destinasi wisata berdampingan"}
                    width={1500} height={1108} sizes="(max-width: 760px) 92vw, 52vw" data-parallax="cover" />
                </Link> : <ProjectEvidence slug={slug} lang={lang} />}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

