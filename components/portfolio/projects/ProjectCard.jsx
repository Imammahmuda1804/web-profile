import Link from "next/link";
import { FiArrowUpRight, FiCheckSquare } from "react-icons/fi";
import { projectCategories, projectFilterQuery, projectStatuses } from "@/lib/projectModel.mjs";
import { localizedPath } from "@/lib/portfolioRoutes.mjs";
import ProjectGallery from "./ProjectGallery";
import ProjectActions from "./ProjectActions";
import ProjectEvidence, { RanahMetrics } from "./ProjectEvidence";
import ProjectMetrics from "./ProjectMetrics";
import { MediaPlaceholder, ProjectVideoPreview } from "./ProjectMedia";

function CardVisual({ project, lang, modal }) {
  const { template, media, metrics, slug, title } = project;
  const images = media.filter(({ type }) => type === "image");
  if (project.isRanah) {
    const comparison = images.findIndex(({ src }) => src === "/images/projects/ranah-insight-comparison.webp");
    if (comparison > 0) images.unshift(...images.splice(comparison, 1));
  }
  const video = media.find(({ type }) => type === "video");
  const en = lang === "en";

  if (template === "video" && video) return <ProjectVideoPreview media={video} title={title} lang={lang} id={`card-video-${slug}`} />;
  if (template === "campaign" && metrics.length) return <ProjectMetrics metrics={metrics.slice(0, 3)} lang={lang} animate />;
  if (template === "qa") return <div className="project-qa-preview">
    {metrics.length > 0 && <ProjectMetrics metrics={metrics.slice(0, 3)} lang={lang} />}
    {project.tags.length > 0 && <ul>{project.tags.slice(0, 4).map((tag) => <li key={tag}><FiCheckSquare aria-hidden="true" />{tag}</li>)}</ul>}
    {!metrics.length && !project.tags.length && <p>{en ? "Test evidence is available in the case study when published." : "Bukti pengujian tersedia di studi kasus saat diterbitkan."}</p>}
  </div>;
  if (images.length > 0) return <ProjectGallery images={images} title={title} lang={lang} t={modal} layout={template} />;
  if (slug === "lms-pt-inovindo") return <ProjectEvidence slug={slug} lang={lang} />;
  return <MediaPlaceholder lang={lang} video={template === "video"} />;
}

export default function ProjectCard({ project, lang, t, modal, filter, lead = false }) {
  const en = lang === "en";
  const heading = project.isRanah ? "Ranah Insight" : (lead && project.featuredTitle?.trim()) || project.title;
  const category = Object.hasOwn(projectCategories, project.category) ? projectCategories[project.category][lang] : project.category;
  const status = project.status ? projectStatuses[project.status][lang] : null;
  const showSummary = project.template !== "graphic" && project.summary;

  return <article className="project-card" data-project={project.slug} data-template={project.template} data-lead={lead}
    onPointerMove={(event) => {
      if (event.pointerType !== "mouse" || !window.matchMedia("(pointer: fine) and (hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;
      const card = event.currentTarget;
      const control = event.target.closest("button.project-preview, button.project-video-preview, a.project-card-title");
      card.toggleAttribute("data-cursor", Boolean(control));
      if (control) {
        const bounds = card.getBoundingClientRect();
        card.style.setProperty("--cursor-x", `${Math.min(event.clientX - bounds.left + 12, bounds.width - 55)}px`);
        card.style.setProperty("--cursor-y", `${event.clientY - bounds.top + 12}px`);
      }
    }} onPointerLeave={(event) => event.currentTarget.removeAttribute("data-cursor")}>
    <div className="project-card-media" data-ranah={project.isRanah || undefined}><CardVisual project={project} lang={lang} modal={modal} /></div>
    <div className="project-card-body">
      {(category || status || project.year) && <div className="project-card-meta">
        {category && <span>{category}</span>}{status && <span className="project-card-status">{status}</span>}{project.year && <span>{project.year}</span>}
      </div>}
      <h3><Link className="project-card-title" href={localizedPath(`/projects/${project.slug}`, lang) + projectFilterQuery(filter)}>
        {heading}<FiArrowUpRight aria-hidden="true" />
      </Link></h3>
      {showSummary && <p className="project-card-summary">{project.isRanah && project.summary === project.description
        ? (en ? "Travelers can compare two destinations side by side, from visitor sentiment to the topics people mention most."
          : "Wisatawan bisa membandingkan dua destinasi berdampingan, dari sentimen pengunjung hingga topik yang paling sering dibahas.")
        : project.summary}</p>}
      {project.isRanah && <RanahMetrics result={project.caseStudy?.result} lang={lang} />}
      {project.template !== "graphic" && project.template !== "qa" && project.tags.length > 0 && <ul className="project-card-tags" aria-label={t.caseStudyLabels.tech}>
        {project.tags.slice(0, 4).map((tag) => <li key={tag}>{tag}</li>)}
      </ul>}
      <div className="project-card-actions"><ProjectActions project={project} t={t} compact /></div>
    </div>
    <span className="project-card-cursor" aria-hidden="true">{en ? "View" : "Lihat"}</span>
  </article>;
}
