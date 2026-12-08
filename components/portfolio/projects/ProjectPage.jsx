import { notFound, permanentRedirect } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { FiArrowLeft } from "react-icons/fi";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getLocalizedData, translations } from "@/data/translations";
import { getPublicPortfolio } from "@/lib/server/portfolioRepository";
import { isPortfolioImage } from "@/lib/portfolioImages.mjs";
import { projectSlug, localizedPath, metadataFor } from "@/lib/portfolioRoutes.mjs";
import { withRanahPresentation } from "@/lib/ranahPresentation.mjs";
import ProjectEvidence from "./ProjectEvidence";
import ProjectGallery from "./ProjectGallery";
import ProjectActions from "./ProjectActions";
import CaseIntro from "./CaseIntro";
import RanahDemo from "./RanahDemo";
import ReviewPipeline from "./ReviewPipeline";
import PipelineArt from "./PipelineArt";

const brief = {
  ranah: {
    id: ["Ribuan ulasan destinasi sulit dibandingkan satu per satu.", "Saya memetakan kebutuhan wisatawan dan admin, lalu membangun dashboard, API, dan aplikasi mobile.", "Saya mendokumentasikan 48 skenario uji fungsi untuk web wisatawan, web admin, dan aplikasi mobile."],
    en: ["Thousands of destination reviews are difficult to compare one at a time.", "I mapped traveler and admin needs, then built the dashboard, API, and mobile app.", "I documented 48 functional test scenarios for the traveler website, admin website, and mobile app."],
  },
  "lms-pt-inovindo": {
    id: ["Siswa perlu memilih, membeli, dan membuka materi kelas dalam satu alur.", "Saya memimpin tim magang tiga orang dan merancang skema basis data.", "Tim menguji alur pembayaran Midtrans, API, dan regresi sebelum serah terima."],
    en: ["Learners needed one flow to choose, purchase, and open a course.", "I led a three-person internship team and designed the database schema.", "The team tested Midtrans payments, APIs, and regressions before handover."],
  },
};

async function resolveProject(params, lang) {
  const { slug } = await params;
  const portfolio = getLocalizedData(await getPublicPortfolio(), lang);
  const projects = withRanahPresentation(portfolio.projects);
  const project = projects.find((entry) => projectSlug(entry) === slug) ||
    projects.find((entry) => String(entry.id) === slug);
  if (!project) notFound();
  const canonical = `/projects/${projectSlug(project)}`;
  if (projectSlug(project) !== slug) permanentRedirect(localizedPath(canonical, lang));
  return { portfolio, project, canonical };
}

export async function projectMetadata(params, lang) {
  const { project, canonical } = await resolveProject(params, lang);
  return metadataFor({ lang, path: canonical, title: project.title,
    description: project.summary || project.description, image: project.images?.find((src) => isPortfolioImage(src) && !src.startsWith("/placeholders/")) });
}

export default async function ProjectPage({ params, lang }) {
  const { portfolio, project, canonical } = await resolveProject(params, lang);
  const t = translations[lang];
  const study = project.caseStudy || {};
  const labels = t.projects.caseStudyLabels;
  const sections = ["context", "role", "process", "solution", "result"].filter((section) => study[section]);
  const images = (project.images || []).filter((src) => isPortfolioImage(src) && !src.startsWith("/placeholders/"));
  const badges = (project.techBadges || project.techIcons || []).filter(Boolean);
  const slug = projectSlug(project);
  const { isRanah } = project;
  const evidence = isRanah || slug === "lms-pt-inovindo";
  const en = lang === "en";
  const introduction = isRanah
    ? (en ? "Ranah Insight turns Google Maps reviews into sentiment and topic summaries. Travelers can use those findings to compare destinations."
      : "Ranah Insight merangkum sentimen dan topik dari ulasan Google Maps. Wisatawan bisa memakai ringkasan itu untuk membandingkan destinasi.")
    : project.description;
  const summary = ["context", "role", "result"].flatMap((key, index) => {
    const text = brief[isRanah ? "ranah" : slug]?.[lang][index] || study[key];
    const label = (en ? ["Problem", "My role", "Outcome"] : ["Masalah", "Peran saya", "Hasil"])[index];
    return text ? [{ key, text, label }] : [];
  });
  return (
    <>
      <Navbar lang={lang} name={portfolio.profile.name} path={canonical} t={t} />
      <main id="main-content" className="editorial-wrap editorial-case space-y-8">
        <Link href={`${localizedPath("/", lang)}#portofolio`} className="portfolio-button portfolio-text">
          <FiArrowLeft aria-hidden="true" />{lang === "en" ? "Back to projects" : "Kembali ke proyek"}
        </Link>
        <header className="case-overview" data-with-visual={isRanah}>
          <div className="case-hero-copy">
            <h1 className="editorial-heading">{isRanah ? "Ranah Insight" : project.title}</h1>
            {introduction && <CaseIntro description={introduction} />}
            <div className="case-actions">
              {isRanah && <a className="portfolio-button portfolio-primary" href="#ranah-demo">{en ? "Explore the demo" : "Coba demo"}</a>}
              <ProjectActions project={project} t={t.projects} />
            </div>
          </div>
          {isRanah && <a href="#ranah-demo" className="case-hero-image" aria-label={en ? "Explore Ranah Insight product screens" : "Jelajahi layar aplikasi Ranah Insight"}>
            <Image src="/images/projects/ranah-insight-comparison.webp" alt="" width={1500} height={1108}
              sizes="(max-width: 760px) 92vw, 47vw" loading="eager" data-parallax="case-cover" />
          </a>}
          {summary.length > 0 && <dl className="case-brief">
            {summary.map(({ key, label, text }) => <div key={key}>
              <dt>{study[key] ? <a href={`#case-${key}`}>{label}</a> : label}</dt><dd>{text}</dd>
            </div>)}
          </dl>}
        </header>
        {isRanah && <RanahDemo lang={lang} />}
        {isRanah && <ReviewPipeline lang={lang}><PipelineArt /></ReviewPipeline>}
        {evidence && <div className="editorial-case-media"><ProjectEvidence slug={slug} isRanah={isRanah} result={study.result} lang={lang} detailed /></div>}
        {images.length > 0 && <div className="overflow-clip rounded-xl border border-border">
          <ProjectGallery images={images} title={project.title} lang={lang} t={t.modal} cover />
        </div>}
        {sections.length > 0 && <div className="case-reading">
          <nav className="case-chapters" aria-label={lang === "en" ? "Study sections" : "Bagian studi kasus"}>
            {sections.map((section) => <a key={section} href={`#case-${section}`}>{labels[section]}</a>)}
          </nav>
          <div className="editorial-case-story editorial-lined-list">
            {sections.map((section) => (
              <article id={`case-${section}`} key={section}>
                <h2 className="font-display text-xl font-bold" data-copy-motion="title">{labels[section]}</h2>
                <p className="max-w-[65ch] whitespace-pre-line text-muted" data-copy-motion="body">{study[section]}</p>
              </article>
            ))}
          </div>
        </div>}
        {badges.length > 0 && <section className="space-y-3">
          <h2 className="font-display text-xl font-bold">{labels.tech}</h2>
          <ul className="flex flex-wrap gap-2">{badges.map((badge, index) =>
            <li key={index} className="rounded-full border border-border px-3 py-1 text-sm text-muted">{badge}</li>)}</ul>
        </section>}
      </main>
      <Footer profile={portfolio.profile} t={t.footer} />
    </>
  );
}
