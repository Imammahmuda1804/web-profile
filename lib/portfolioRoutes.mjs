export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://web-portofolio-imam.netlify.app";

export function localizedPath(path, lang) {
  return lang === "en" ? `/en${path === "/" ? "" : path}` : path;
}

export function metadataFor({ lang, path, title, description, image }) {
  const canonical = localizedPath(path, lang);
  const socialTitle = typeof title === "string" ? title : title.absolute;
  return {
    title,
    description,
    alternates: { canonical, languages: { id: path, en: localizedPath(path, "en"), "x-default": path } },
    openGraph: {
      type: "website", url: canonical, title: socialTitle, description,
      locale: lang === "en" ? "en_US" : "id_ID",
      alternateLocale: [lang === "en" ? "id_ID" : "en_US"],
      ...(image ? { images: [image] } : {}),
    },
    twitter: { card: "summary_large_image", title: socialTitle, description, ...(image ? { images: [image] } : {}) },
  };
}

export function projectSlug(entry) {
  if(entry.publicSlug)return entry.publicSlug;
  if(entry.isRanah || entry.slug==="project-1789027087178")return "ranah-insight";
  if(entry.slug==="tourism-bi-platform"){
    if(entry.links?.repo?.endsWith("/web-profile") || entry.githubUrl?.endsWith("/web-profile"))return "studio-imam";
    const demo=entry.links?.demo || entry.websiteUrl;
    return demo && !/^https?:\/\/(www\.)?ranahinsight\.web\.id(\/|$)/i.test(demo) ? "studio-imam" : "ranah-insight";
  }
  return entry.slug || `project-${String(entry.id).toLowerCase()}`;
}

// This old public address was shared for the thesis before its CMS row
// was reused for Studio Imam. Never resolve it to the repurposed row.
export function resolvePublicProject(projects,slug){
  if(slug==="tourism-bi-platform")return projects.find(entry=>projectSlug(entry)==="ranah-insight");
  return projects.find(entry=>projectSlug(entry)===slug) ||
    projects.find(entry=>entry.slug===slug || String(entry.id)===slug || entry.aliases?.includes(slug));
}

export function studyUrl(project,lang,role){
  return localizedPath("/projects/"+projectSlug(project),lang)+(role?"?focus="+encodeURIComponent(role):"");
}

// Previously shared links to projects, roles and camera presets open directly in the studio.
export function portfolioView(view,project,focus,layer){
  if(view==="professional" || view==="summary")return view;
  if(view==="studio" || view==="still" || project || focus || layer==="hybrid")return "studio";
  return "choose";
}

export function professionalUrl(lang,role,project){
  const path=project?studyUrl(project,lang,role):localizedPath("/",lang)+(role?"?focus="+encodeURIComponent(role):"");
  return path+(role?"&":"?")+"view=professional";
}

export function studioUrl(lang,role,{still=false,hybrid=false}={}){
  return localizedPath("/",lang)+"?view="+(still?"still":"studio")+
    (hybrid?"&layer=hybrid":"")+(role?"&focus="+encodeURIComponent(role):"");
}

export function summaryUrl(lang,role){
  return localizedPath("/",lang)+"?view=summary"+(role?"&focus="+encodeURIComponent(role):"");
}

