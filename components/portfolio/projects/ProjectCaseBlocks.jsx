import Image from "next/image";
import { isFigmaEmbed, projectStatuses } from "@/lib/projectModel.mjs";
import CaseIntro from "./CaseIntro";
import ProjectActions from "./ProjectActions";
import ProjectGallery from "./ProjectGallery";
import { ProjectImage, ProjectVideoPlayer } from "./ProjectMedia";

export function CaseHero({ project, introduction, contribution, lang, t }) {
  const en = lang === "en";
  const status = project.status && projectStatuses[project.status][lang];
  const facts = [[en ? "Year" : "Tahun", project.year], [en ? "Duration" : "Durasi", project.duration], ["Status", status]].filter(([, value]) => value);
  const hasActions = project.isRanah || project.links.demo || project.links.repo || project.links.figma;
  const cover = project.media.find(({ type, poster }) => type === "image" || poster);
  const coverImage = cover?.type === "image" ? cover : cover?.poster ? { src: cover.poster, alt: cover.alt } : null;

  return <header className="case-overview" data-with-visual={Boolean(project.isRanah || coverImage)}>
    <div className="case-hero-copy">
      <h1 className="editorial-heading">{project.isRanah ? "Ranah Insight" : project.title}</h1>
      {facts.length > 0 && <dl className="case-facts">
        {facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl>}
      {introduction && <CaseIntro description={introduction} />}
      {contribution && <div className="case-contribution"><strong>{en?"My role":"Peran saya"}</strong>
        <p>{contribution}</p></div>}
      {hasActions && <div className="case-actions">
        {project.isRanah && <a className="portfolio-button portfolio-primary" href="#ranah-demo">{en ? "View simulation" : "Lihat simulasi"}</a>}
        <ProjectActions project={project} t={t.projects} />
      </div>}
    </div>
    {project.isRanah && <a href="#ranah-demo" className="case-hero-image" aria-label={en ? "Explore Ranah Insight product screens" : "Jelajahi layar aplikasi Ranah Insight"}>
      <Image src="/images/projects/ranah-insight-comparison.webp" alt="" width={1500} height={1108}
        sizes="(max-width: 760px) 92vw, 47vw" loading="eager" fetchPriority="high" data-parallax="case-cover" />
    </a>}
    {!project.isRanah && coverImage && <a href="#case-media-heading" className="case-hero-image case-project-cover" aria-label={en ? "Explore project media" : "Lihat media proyek"}>
      <ProjectImage cover item={coverImage} title={project.title} lang={lang} sizes="(max-width: 760px) 92vw, 47vw" className="object-contain" />
    </a>}
  </header>;
}

export function CaseMedia({ project, lang, modal }) {
  const en = lang === "en";
  const images = project.media.filter(({ type }) => type === "image");
  const videos = project.media.filter(({ type }) => type === "video");
  let embed;
  if (isFigmaEmbed(project.links.figmaEmbed)) {
    embed = new URL(project.links.figmaEmbed);
    if (!embed.searchParams.has("embed-host")) embed.searchParams.set("embed-host", "imam-portfolio");
  }
  if (!images.length && !videos.length && !embed) return null;

  return <section className="case-media-block" aria-labelledby="case-media-heading">
    <h2 id="case-media-heading">{en ? "Project media" : "Media proyek"}</h2>
    {videos.map((media, index) => <ProjectVideoPlayer key={media.src} media={media} title={project.title} lang={lang} id={`case-video-${index}`} />)}
    {images.length > 0 && <div className="overflow-clip rounded-xl border border-border">
      <ProjectGallery images={images} title={project.title} lang={lang} t={modal} cover />
    </div>}
    {embed && <details className="reading-more">
      <summary>{en ? "Open embedded Figma prototype" : "Buka prototipe Figma"}</summary>
      <iframe className="case-embed" src={embed.href} loading="lazy" allowFullScreen title={`${en ? "Figma prototype" : "Prototipe Figma"} · ${project.title}`} />
    </details>}
  </section>;
}

export function CaseStory({ project, study, lang, labels }) {
  const sections = ["context", "process", "solution", "testing", "lessons"].filter((section) => study[section] ||
    (section === "process" && project.processSteps.length));
  if (!sections.length) return null;

  return <div className="case-reading">
    <nav className="case-chapters" aria-label={lang === "en" ? "Study sections" : "Bagian studi kasus"}>
      {sections.map((section) => <a key={section} href={`#case-${section}`}>{labels[section]}</a>)}
    </nav>
    <div className="editorial-case-story editorial-lined-list">
      {sections.map((section) => <article id={`case-${section}`} key={section}>
        <h2 className="font-display text-xl font-bold" data-copy-motion="title">{labels[section]}</h2>
        {study[section] && <p className="max-w-[65ch] whitespace-pre-line text-muted">{study[section]}</p>}
        {section === "process" && project.processSteps.length > 0 && <ol className="case-timeline">
          {project.processSteps.map((step, index) => <li key={index}>{step}</li>)}
        </ol>}
      </article>)}
    </div>
  </div>;
}

export function CaseTools({ tags, label }) {
  if (!tags.length) return null;
  return <section className="space-y-3">
    <h2 className="font-display text-xl font-bold">{label}</h2>
    <ul className="flex flex-wrap gap-2">{tags.map((tag) =>
      <li key={tag} className="rounded-full border border-border px-3 py-1 text-sm text-muted">{tag}</li>)}</ul>
  </section>;
}
