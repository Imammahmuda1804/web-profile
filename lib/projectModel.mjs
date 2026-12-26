import { isPortfolioImage } from "./portfolioImages.mjs";
import { sectionId } from "./projectBlocks.mjs";
import { featuredProjects } from "./featuredProjects.mjs";

export const projectCategories = {
  "web-development": { id: "Pengembangan web", en: "Web development", template: "dev" },
  "system-analysis": { id: "Analisis sistem", en: "System analysis", template: "dev" },
  "ui-ux": { id: "UI/UX", en: "UI/UX", template: "interface" },
  "graphic-design": { id: "Desain grafis", en: "Graphic design", template: "graphic" },
  video: { id: "Video & motion", en: "Video & motion", template: "video" },
  campaign: { id: "Kampanye iklan", en: "Ad campaigns", template: "campaign" },
  "data-analysis": { id: "Analisis data", en: "Data analysis", template: "data" },
  "3d-modeling": { id: "Pemodelan 3D", en: "3D modeling", template: "3d" },
  "it-support": { id: "Dukungan TI", en: "IT support", template: "it" },
  other: { id: "Lainnya", en: "Other", template: "default" },
  qa: { id: "QA", en: "QA", template: "qa" },
};

export const projectStatuses = {
  live: { id: "Live", en: "Live" },
  "in-progress": { id: "Dalam proses", en: "In progress" },
  "open-source": { id: "Sumber terbuka", en: "Open source" },
};

export const projectFocus={
  programmer:"Programmer","system-analyst":"System Analyst","quality-assurance":"Quality Assurance",
  "it-support":"IT Support","digital-marketing":"Digital Marketing",
};
export const sectionTypes={details:"Catatan dan bukti",flow:"Alur interaktif",sample:"Bukti sesuai posisi"};

export function projectCover(project){
  const visual=m=>m.type==="image"?m.src:m.poster;
  return project.media.find(m=>m.cover && visual(m)) || project.media.find(m=>m.gallery!==false && visual(m));
}

export const imageOf=m=>m?.type==="image"?m.src:m?.poster;

export function newProject(id,copy){
  const base=copy?{...structuredClone(copy),title:copy.title+" (salinan)",title_en:copy.title_en?copy.title_en+" (copy)":""}
    :{title:"",description:"",images:[],media:[],categories:[],tags:[],metrics:[],sections:[]};
  return {...base,id,slug:"project-"+id,publicSlug:"",aliases:[],relations:[],draft:true,contentVersion:1};
}

const nonempty = (value) => typeof value === "string" ? value.trim() : "";
const imageAvailable = (src) => isPortfolioImage(src) && !src.startsWith("/placeholders/");
const techNames = new Map(["Next.js", "NestJS", "TypeScript", "Flutter", "Dart", "FastAPI", "Python", "PostgreSQL", "MySQL", "Laravel", "Filament", "React", "Figma", "Supabase"]
  .map((name) => [name.toLowerCase().replace(".", ""), name]));
const tagLabel = (tag) => techNames.get(tag.toLowerCase()) || tag;

export function isProjectFile(value, type) {
  if (typeof value !== "string" || !value || /[\\\s]/.test(value)) return false;
  if (!/^https:\/\//i.test(value) && (!/^\/(?!\/)/.test(value) || value.includes(".."))) return false;
  try {
    const { pathname } = new URL(value, "https://example.invalid");
    return (type === "captions" ? /\.vtt$/i : /\.(?:mp4|webm)$/i).test(pathname);
  } catch {
    return false;
  }
}

export function isFigmaEmbed(value) {
  try {
    const url = new URL(value);
    return url.origin === "https://embed.figma.com" && /^\/(?:design|proto|board|file)\/[a-z0-9]+/i.test(url.pathname);
  } catch {
    return false;
  }
}

// Keep the two CMS languages paired during edits, including blank translations.
export function timelineRows(project){
  const lines=value=>value?.split(/\r?\n/) || [];
  const id=lines(project.processSteps),en=lines(project.processSteps_en);
  return Array.from({length:Math.max(id.length,en.length)},(_,i)=>({id:id[i] || "",en:en[i] || ""}));
}

export function normalizeProjects(projects, featuredSlugs, lang) {
  const picked = new Set(featuredProjects(projects, featuredSlugs).map(({ slug }) => slug));
  const local = (record, key) => nonempty(lang === "en" ? record[`${key}_en`] : "") || nonempty(record[key]);

  return projects.map((project) => {
    const categories = [...new Set([project.category, ...(project.categories || [])].filter(Boolean))];
    const category = categories[0] || "";
    const media=[];
    for(const item of project.media || []){
      const src=item.type==="image"?local(item,"src"):item.src;
      if(item.type==="image"?!imageAvailable(src):item.type!=="video" || !isProjectFile(src,"video"))continue;
      media.push({...item,src,label:local(item,"label"),alt:local(item,"alt"),
        description:local(item,"description"),shareImage:local(item,"shareImage")});
    }
    for(const src of (project.images || []).filter(imageAvailable)){
      if(!media.some(item=>item.src===src))media.push({type:"image",src});
    }
    const sections=(project.sections || []).map((section,index)=>({
      ...section,uid:sectionId(section,index),title:local(section,"title"),body:local(section,"body"),source:local(section,"source"),
      summary:local(section,"summary"),image:local(section,"image"),
      rows:(section.rows || []).map(r=>[local(r,"label"),local(r,"value")]).filter(([k,v])=>k && v),
    })).filter(s=>s.title && (s.rows.length || s.body || s.summary || s.image));
    return {
      ...project,
      category,
      categories,
      template: Object.hasOwn(projectCategories, category) ? projectCategories[category].template : "default",
      title:local(project,"title"),
      summary: local(project,"summary") || local(project,"description"),
      role: local(project, "role") || nonempty(project.caseStudy?.role),
      shortRole:local(project,"role"),
      workType:local(project,"workType"),
      year: project.year || null,
      duration: local(project, "duration"),
      processSteps: timelineRows(project).map(step=>nonempty(step[lang]) || nonempty(step.id)).filter(Boolean),
      tags: [...new Set((project.tags || project.techBadges || project.techIcons || []).map(nonempty).filter(Boolean).map(tagLabel))],
      links: Object.fromEntries(Object.entries({ demo: project.websiteUrl, repo: project.githubUrl, figma: project.figmaUrl, ...project.links }).filter(([, value]) => nonempty(value))),
      media,sections,attachments:project.attachments || [],
      featured: picked.has(project.slug),
      metrics: (project.metrics || []).flatMap((item) => {
        const label = local(item, "label");
        const value = typeof item.value === "string" && item.value.trim() ? Number(item.value.replace(",", ".")) : item.value;
        return label && Number.isFinite(value) ? [{ ...item, label, value }] : [];
      }),
      status: Object.hasOwn(projectStatuses, project.status || "") ? project.status : null,
    };
  });
}

export function projectFilterQuery(category) {
  return category === "all" || (typeof category === "string" && Object.hasOwn(projectCategories, category))
    ? `?cat=${category}` : "";
}

export function projectFilters(projects) {
  return Object.keys(projectCategories).map((key) => ({
    key, count: projects.filter(({ categories }) => categories.includes(key)).length,
  })).filter(({ count }) => count > 0);
}
