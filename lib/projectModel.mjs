import { isPortfolioImage } from "./portfolioImages.mjs";
import { featuredProjects } from "./featuredProjects.mjs";

export const projectCategories = {
  "web-development": { id: "Pengembangan web", en: "Web development", template: "dev" },
  "system-analysis": { id: "Analisis sistem", en: "System analysis", template: "dev" },
  "ui-ux": { id: "UI/UX", en: "UI/UX", template: "interface" },
  "graphic-design": { id: "Desain grafis", en: "Graphic design", template: "graphic" },
  video: { id: "Video & motion", en: "Video & motion", template: "video" },
  campaign: { id: "Kampanye iklan", en: "Ad campaigns", template: "campaign" },
  qa: { id: "QA", en: "QA", template: "qa" },
};

export const projectStatuses = {
  live: { id: "Live", en: "Live" },
  "in-progress": { id: "Dalam proses", en: "In progress" },
  "open-source": { id: "Sumber terbuka", en: "Open source" },
};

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

export function normalizeProjects(projects, featuredSlugs, lang) {
  const picked = new Set(featuredProjects(projects, featuredSlugs).map(({ slug }) => slug));
  const local = (record, key) => nonempty(lang === "en" ? record[`${key}_en`] : "") || nonempty(record[key]);

  return projects.map((project) => {
    const categories = [...new Set([project.category, ...(project.categories || [])].filter(Boolean))];
    const category = categories[0] || "";
    const media = new Map();
    for (const item of project.media || []) {
      const valid = item.type === "image" ? imageAvailable(item.src) : item.type === "video" && isProjectFile(item.src, "video");
      if (valid) media.set(item.src, { ...item, alt: local(item, "alt"), description: local(item, "description") });
    }
    for (const src of (project.images || []).filter(imageAvailable)) {
      // This legacy placeholder depicts Tedja, unrelated to the KPR coursework.
      // Keep it available in the editor; explicitly selected media take precedence.
      if(project.slug==="kpr-housing-platform" && ["/proyek-3.png","/images/proyek-3.webp"].includes(src))continue;
      if (!media.has(src)) media.set(src, { type: "image", src });
    }
    const certificate=[...media.keys()].find(src=>src.endsWith("/1789027037963_0lqj93.png"));
    const attachments=[...(project.attachments || [])];
    const coursework=project.slug==="kpr-housing-platform" && !!certificate;
    if(coursework){
      media.delete(certificate);
      if(!attachments.some(a=>a.src===certificate))attachments.push({src:certificate,name:"Sertifikat kelas BuildWithAngga",name_en:"BuildWithAngga course certificate"});
      if(!media.size){
        const src="/studio/mortgage-"+lang+".svg";
        media.set(src,{type:"image",src,alt:lang==="en"?"Workflow diagram from installment estimate and document approval to payment confirmation":"Diagram simulasi angsuran, persetujuan berkas, dan konfirmasi pembayaran"});
      }
    }
    const repo = project.links?.repo ?? project.githubUrl;
    if (project.isRanah) {
      const src = "/images/projects/ranah-insight-comparison.webp";
      if (!media.has(src)) media.set(src, { type: "image", src, alt: lang === "en" ? "Ranah Insight destination comparison" : "Perbandingan destinasi di Ranah Insight" });
    } else if (!media.size && repo === "https://github.com/Imammahmuda1804/web-profile") {
      for(const [mode,caption] of [["live",lang==="en"?"Open the drawers to explore projects from the CMS.":"Buka laci di studio 3D untuk memilih proyek dari CMS."],["still",lang==="en"?"Without WebGL, open the same projects through the menu.":"Tanpa WebGL, proyek yang sama tetap tersedia melalui menu."]]){
        const src="/studio/overview-"+mode+".jpg";
        media.set(src,{type:"image",src,alt:caption,description:caption});
      }
    }
    return {
      ...project,
      category,
      categories,
      template: Object.hasOwn(projectCategories, category) ? projectCategories[category].template : "default",
      summary: nonempty(project.summary) || nonempty(project.description),
      role: local(project, "role") || nonempty(project.caseStudy?.role),
      year: project.year || null,
      duration: local(project, "duration"),
      processSteps: local(project, "processSteps").split(/\r?\n/).map(nonempty).filter(Boolean),
      tags: [...new Set((project.tags || project.techBadges || project.techIcons || []).map(nonempty).filter(Boolean).map(tagLabel))],
      links: Object.fromEntries(Object.entries({ demo: project.websiteUrl, repo: project.githubUrl, figma: project.figmaUrl, ...project.links }).filter(([, value]) => nonempty(value))),
      media: [...media.values()],attachments,coursework,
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
