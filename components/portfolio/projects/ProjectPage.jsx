import { notFound, permanentRedirect } from "next/navigation";
import { getLocalizedData } from "@/data/translations";
import { getPublicPortfolio } from "@/lib/server/portfolioRepository";
import { projectSlug, resolvePublicProject, localizedPath, metadataFor } from "@/lib/portfolioRoutes.mjs";
import { withRanahPresentation } from "@/lib/ranahPresentation.mjs";
import { normalizeProjects } from "@/lib/projectModel.mjs";
import { projectWriting } from "@/lib/studioWriting.mjs";
import Home from "../Home";

async function resolveProject(params, lang, query) {
  const { slug } = await params;
  const portfolio = getLocalizedData(await getPublicPortfolio(), lang);
  const projects = normalizeProjects(withRanahPresentation(portfolio.projects), portfolio.featuredProjectSlugs, lang);
  const project = resolvePublicProject(projects,slug);
  if (!project) notFound();
  const canonical = `/projects/${projectSlug(project)}`;
  if (projectSlug(project) !== slug && query) {
    const search=new URLSearchParams();
    if(typeof query.focus==="string")search.set("focus",query.focus);
    if(query.view==="summary")search.set("view","summary");
    permanentRedirect(localizedPath(canonical,lang)+(search.size?"?"+search:""));
  }
  return { project:projectWriting(project,lang==="en"), canonical };
}

export async function projectMetadata(params, lang) {
  const { project, canonical } = await resolveProject(params, lang);
  const cover = project.media.find(({ type, poster }) => type === "image" || poster);
  const image=cover?.type==="image"?cover.src:cover?.poster;
  return metadataFor({ lang, path: canonical, title: project.isRanah?"Ranah Insight":project.title,
    description: project.summary, image: image?.replace(/^\/studio\/mortgage-(en|id)\.svg$/,"/studio/mortgage-$1.jpg") });
}

export default async function ProjectPage({ params, lang, searchParams }) {
  const query=await searchParams || {};
  const {project}=await resolveProject(params,lang,query);
  return <Home lang={lang} initialProject={projectSlug(project)} initialFocus={query.focus} view={query.view} />;
}
