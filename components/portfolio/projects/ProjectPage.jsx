import { notFound, permanentRedirect } from "next/navigation";
import { getLocalizedData } from "@/data/translations";
import { getPublicPortfolio } from "@/lib/server/portfolioRepository";
import { projectSlug, resolvePublicProject, localizedPath, metadataFor } from "@/lib/portfolioRoutes.mjs";
import { normalizeProjects, imageOf, projectCover } from "@/lib/projectModel.mjs";
import Home from "../Home";

async function resolveProject(params, lang, query) {
  const { slug } = await params;
  const portfolio = getLocalizedData(await getPublicPortfolio(), lang);
  const projects = normalizeProjects(portfolio.projects, portfolio.featuredProjectSlugs, lang);
  const project = resolvePublicProject(projects,slug);
  if (!project) notFound();
  const canonical = `/projects/${projectSlug(project)}`;
  if (projectSlug(project) !== slug && query) {
    const search=new URLSearchParams();
    if(typeof query.focus==="string")search.set("focus",query.focus);
    if(["summary","professional","studio","still"].includes(query.view))search.set("view",query.view);
    permanentRedirect(localizedPath(canonical,lang)+(search.size?"?"+search:""));
  }
  return { project, canonical, name: portfolio.profile.name };
}

export async function projectMetadata(params, lang) {
  const { project, canonical, name } = await resolveProject(params, lang);
  const cover=projectCover(project);
  return metadataFor({lang,path:canonical,title:{absolute:[project.title,name].filter(Boolean).join(" | ")},
    description:project.summary,image:cover?.shareImage || imageOf(cover)});
}

export default async function ProjectPage({ params, lang, searchParams }) {
  const query=await searchParams || {};
  const {project}=await resolveProject(params,lang,query);
  return <Home lang={lang} initialProject={projectSlug(project)} initialFocus={query.focus} view={query.view} />;
}
