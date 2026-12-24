import { isFigmaEmbed, projectStatuses, projectCover } from "@/lib/projectModel.mjs";
import CaseIntro from "./CaseIntro";
import ProjectActions from "./ProjectActions";
import ProjectGallery from "./ProjectGallery";
import { ProjectImage, ProjectVideoPlayer } from "./ProjectMedia";

export function CaseHero({ project, introduction, lang, t, hasDemo }) {
  const en = lang === "en";
  const status = project.status && projectStatuses[project.status][lang];
  const shortRole=project.role;
  const facts = [[en ? "Role" : "Peran",shortRole],[en ? "Year" : "Tahun", !project.duration?.includes(String(project.year)) && project.year], [en ? "Duration" : "Durasi", project.duration], ["Status", status]].filter(([, value]) => value);
  const hasActions = hasDemo || project.links.demo || project.links.repo || project.links.backend || project.links.figma;
  const cover = projectCover(project);
  const showDemo = hasDemo && (cover?.demo || cover?.gallery===false);
  const coverImage = cover?.type === "image" ? cover : cover?.poster ? { src: cover.poster, alt: cover.alt } : null;

  return <header className="case-overview" data-with-visual={Boolean(coverImage)}>
    <div className="case-hero-copy">
      <h1 className="editorial-heading">{project.title}</h1>
      {facts.length > 0 && <dl className="case-facts">
        {facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl>}
      {introduction && <CaseIntro description={introduction} />}
      {hasActions && <div className="case-actions">
        {hasDemo && <a className="portfolio-button portfolio-primary" href="#case-demo">{en ? "View screenshots" : "Lihat tangkapan layar"}</a>}
        <ProjectActions project={project} t={t.projects} />
      </div>}
    </div>
    {coverImage && <a href={showDemo?"#case-demo":cover.gallery===false?coverImage.src:"#case-media-heading"} className="case-hero-image case-project-cover" aria-label={en ? "Explore project media" : "Lihat media proyek"}>
      <ProjectImage cover item={coverImage} title={project.title} lang={lang} sizes="(max-width: 760px) 92vw, 47vw" className="object-contain" />
    </a>}
  </header>;
}

export function CaseMedia({ project, lang, modal }) {
  const en = lang === "en";
  const images = project.media.filter(({ type,gallery }) => type === "image" && gallery!==false);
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
  const en=lang==="en";
  const sections=["context","process","solution","testing","lessons"].filter(k=>study[k]);
  const description=project.description && ![project.summary,...sections.map(k=>study[k])].includes(project.description);
  if(!sections.length && !description && !project.processSteps.length)return null;
  return <section className="study-story study-chapter" id="case-story">
    <h2>{en?"How I built it":"Cara saya mengerjakannya"}</h2>
    {description && <p>{project.description}</p>}
    {sections.map(key=><div className="study-row" id={"case-"+key} key={key}>
      <h3>{labels[key]}</h3><p>{study[key]}</p>
    </div>)}
    {project.processSteps.length>0 && <div className="study-row" id="case-timeline">
      <h3>{en?"Project timeline":"Linimasa proses"}</h3>
      <ol>{project.processSteps.map((step,index)=><li key={index}>{step}</li>)}</ol>
    </div>}
  </section>;
}

export function CaseTools({ tags, label }) {
  if (!tags.length) return null;
  return <section className="space-y-3">
    <h2 className="font-display text-xl font-bold">{label}</h2>
    <ul className="flex flex-wrap gap-2">{tags.map((tag) =>
      <li key={tag} className="rounded-full border border-border px-3 py-1 text-sm text-muted">{tag}</li>)}</ul>
  </section>;
}
