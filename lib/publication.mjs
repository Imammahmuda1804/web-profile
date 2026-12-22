import { withRanahPresentation } from "./ranahPresentation.mjs";

// Draft contents are never serialized in the publicly readable "main" row.
export function separateDrafts(portfolio) {
  const drafts=portfolio.projects.filter(p=>p.draft);
  if(!drafts.length)return {published:portfolio};
  const slugs=new Set(drafts.map(p=>p.slug));
  const ids=new Set(drafts.map(p=>p.id));
  const {studio,skillCategories,featuredProjectSlugs=[]}=portfolio;
  // A legacy studio entry may contain the study of a different, now hidden thesis.
  const legacy=portfolio.projects.find(p=>p.slug==="tourism-bi-platform" && !p.draft);
  const presentation=legacy?.caseStudy?withRanahPresentation(portfolio.projects):[];
  const removeStudy=presentation.some(p=>p.isRanah && p.draft) &&
    presentation.some(p=>p.slug===legacy.slug && p.caseStudy===null);
  const published={...portfolio,
    projects:portfolio.projects.filter(p=>!p.draft).map(p=>removeStudy && p===legacy?{...p,caseStudy:null}:p),
    featuredProjectSlugs:featuredProjectSlugs.filter(s=>!slugs.has(s)),
    skillCategories:skillCategories.map(g=>g.projectIds?{...g,projectIds:g.projectIds.filter(id=>!ids.has(id))}:g),
  };
  if(studio?.assignments)published.studio={...studio,assignments:Object.fromEntries(
    Object.entries(studio.assignments).filter(([slug])=>!slugs.has(slug)))};
  return {published,privateData:{drafts,legacy:removeStudy?legacy:undefined,order:portfolio.projects.map(p=>p.slug),featuredProjectSlugs,
    assignments:studio?.assignments,skillCategories}};
}

export function includeDrafts(published,data) {
  if(!data?.drafts)return published;
  const projects=new Map([...published.projects,...data.drafts].map(p=>[p.slug,p]));
  if(data.legacy)projects.set(data.legacy.slug,data.legacy);
  return {...published,projects:data.order.map(slug=>projects.get(slug)).filter(Boolean),
    featuredProjectSlugs:data.featuredProjectSlugs,skillCategories:data.skillCategories,
    ...(data.assignments && {studio:{...published.studio,assignments:data.assignments}})};
}

export function dayKey(now=new Date()){
  return new Date(now.getTime()+7*3600000).toISOString().slice(0,10);
}

export function periodCounts(counts,days,now=new Date()){
  const result=new Map();
  const start=dayKey(new Date(now.getTime()-(days-1)*86400000));
  for(const [raw,total] of Object.entries(counts)){
    const match=/^(\d{4}-\d\d-\d\d)\/(.+)$/.exec(raw);
    if(days && (!match || match[1]<start || match[1]>dayKey(now)))continue;
    const key=match?.[2] || raw;
    result.set(key,(result.get(key)||0)+Number(total));
  }
  return Object.fromEntries(result);
}

export function homeSeo(profile,seo={},lang="id"){
  const en=lang==="en";
  const title=en?seo.title_en:seo.title;
  const description=en?seo.description_en:seo.description;
  const fallback=en?"Web Development & Systems Analysis":"Pengembangan Web & Analisis Sistem";
  return {
    title:title?.trim() && !/^test$/i.test(title.trim())?title.trim():profile.name+" | "+fallback,
    description:description?.trim() && !/^dadad?$/i.test(description.trim())?description.trim():
      (en?"Explore "+profile.name+"’s web development projects, system diagrams, testing work and CV.":
        "Portofolio "+profile.name+". Lihat proyek pengembangan web, analisis sistem, pengujian aplikasi, dan CV sesuai posisi."),
    image:seo.image || "/opengraph-image.png",
  };
}

export function missingFields(project){
  const issues=[];
  if(!project.images?.some(Boolean) && !project.media?.some(m=>m.type==="image"?m.src:m.poster))issues.push("gambar");
  if(!project.summary?.trim() && !project.description?.trim())issues.push("ringkasan");
  if(!project.role?.trim() && !project.caseStudy?.role?.trim())issues.push("kontribusi");
  if(!project.caseStudy?.result?.trim() && !project.metrics?.length)issues.push("hasil");
  if(!project.title_en?.trim() || !(project.summary_en?.trim() || project.description_en?.trim())
    || Object.keys(project.caseStudy || {}).some(k=>!k.endsWith("_en") && typeof project.caseStudy[k]==="string" &&
      project.caseStudy[k].trim() && !project.caseStudy[k+"_en"]?.trim()))issues.push("terjemahan Inggris");
  return issues;
}
