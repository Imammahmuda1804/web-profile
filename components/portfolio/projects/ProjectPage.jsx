import { notFound, permanentRedirect } from "next/navigation";
import { getLocalizedData } from "@/data/translations";
import { getPublicPortfolio } from "@/lib/server/portfolioRepository";
import { projectSlug, localizedPath, metadataFor } from "@/lib/portfolioRoutes.mjs";
import { withRanahPresentation } from "@/lib/ranahPresentation.mjs";
import { normalizeProjects } from "@/lib/projectModel.mjs";
import Home from "../Home";

async function resolveProject(params, lang) {
  const { slug } = await params;
  const portfolio = getLocalizedData(await getPublicPortfolio(), lang);
  const projects = normalizeProjects(withRanahPresentation(portfolio.projects), portfolio.featuredProjectSlugs, lang);
  const project = projects.find((entry) => projectSlug(entry) === slug) ||
    projects.find((entry) => String(entry.id) === slug);
  if (!project) notFound();
  const canonical = `/projects/${projectSlug(project)}`;
  if (projectSlug(project) !== slug) permanentRedirect(localizedPath(canonical, lang));
  return { portfolio, project, canonical };
}

export async function projectMetadata(params, lang) {
  const { project, canonical } = await resolveProject(params, lang);
  const cover = project.media.find(({ type, poster }) => type === "image" || poster);
  return metadataFor({ lang, path: canonical, title: project.title,
    description: project.summary, image: cover?.type === "image" ? cover.src : cover?.poster });
}

export default async function ProjectPage({ params, lang }) {
  const {project}=await resolveProject(params,lang);
  return <Home lang={lang} initialProject={projectSlug(project)} />;
}
