// Offline importer for pre-CMS exports and seed fixtures. Live reads use portfolioDocument.
import { validatePortfolio as parse } from "./portfolioDocument.mjs";
export { revisionSchema, validateProject } from "./portfolioDocument.mjs";
import { migrateExperiencePhotos } from "./studioCollection.mjs";
import { projectSlug } from "./portfolioRoutes.mjs";
import { isPortfolioImage } from "./portfolioImages.mjs";
import { portraitEdition } from "./portfolioPortraits.mjs";
import { defaultFeaturedProjectSlugs, featuredProjects } from "./featuredProjects.mjs";
import { migrateProjectContent } from "./legacyProjects.mjs";
import { correctLegacyContent } from "./legacyContent.mjs";

export function validatePortfolio(value) {
  const parsed=parse(value);
  if(!parsed.success)return parsed;
  const data=migrateProjectContent(migrateExperiencePhotos(parsed.data));
  if(value.featuredProjectSlugs===undefined)data.featuredProjectSlugs=featuredProjects(data.projects,defaultFeaturedProjectSlugs).map(p=>p.slug);
  return parse(data);
}

export function mergePortfolio(defaults, remote) {
  if (!remote || typeof remote !== "object") return defaults;
  const result = { profile: { ...defaults.profile, ...remote.profile } };
  if (remote.studio) result.studio = remote.studio;
  if (remote.profile?.photoEdition !== portraitEdition || !isPortfolioImage(result.profile.photo)) {
    result.profile.photo = defaults.profile.photo;
    result.profile.photoEdition = portraitEdition;
  }
  // Once edited in the CV menu, the saved order, hidden rows and deletions are authoritative.
  if (!remote.profile?.cvEdition) {
    if (result.profile.cvPath === "/cv-imam-mahmuda.pdf") result.profile.cvPath = defaults.profile.cvPath;
    const currentRoles = new Map(defaults.profile.cvRoles.map((role) => [role.id, role]));
    if (Array.isArray(remote.profile?.cvRoles)) {
      const customRoles = remote.profile.cvRoles.filter((role) => role?.available && role.path &&
        role.path !== "/cv-imam-mahmuda.pdf");
      for (const role of customRoles) currentRoles.set(role.id, role);
    }
    result.profile.cvRoles = [...currentRoles.values()];
  }
  for (const key of Object.keys(defaults).filter((key) => key !== "profile")) {
    result[key] = Array.isArray(remote[key]) ? remote[key] : defaults[key];
  }
  result.certifications = result.certifications.map((item) => {
    const certificate = defaults.certifications.find((entry) => entry.name === item.name);
    return certificate ? { ...certificate, ...item, certificateUrl: item.certificateUrl || certificate.certificateUrl } : item;
  });
  result.projects = result.projects.map((entry, index) => {
    if(entry?.contentVersion===1)return entry;
    const matched = defaults.projects.find((item) => item.id === entry?.id);
    const stored = entry && typeof entry === "object" ? entry : {};
    const fallbackId = `legacy-${index + 1}`;
    const existingImages = Array.isArray(stored.images) ? stored.images : matched?.images || [];
    return {
      // A new seed may share the ID of an old CMS row. Do not import its
      // version or its media over the original fields before the legacy upgrade.
      ...(matched?.contentVersion ? {title:matched.title} : matched), ...stored, id: stored.id ?? fallbackId,
      slug: stored.slug || matched?.slug || projectSlug({ id: stored.id ?? fallbackId }),
      images: existingImages.filter((src) => Boolean(src) && isPortfolioImage(src) && !src.startsWith("/placeholders/") &&
        !/\/proyek-1\.(?:png|webp)$/i.test(src)),
    };
  });
  correctLegacyContent(result, defaults);
  // Only enrich the original records. Edited or deliberately removed groups stay removed.
  result.skillsEdition=1;
  if(!remote.skillsEdition && result.skillCategories.length) {
    const ranah=result.projects.find(p=>/ranahinsight/i.test(p.websiteUrl || p.links?.demo || ""));
    const site=result.projects.find(p=>/web-profile/.test(p.links?.repo || p.githubUrl || ""));
    const kpr=result.projects.find(p=>p.slug==="kpr-housing-platform");
    const links={analysis:ranah,"data-ai":ranah,tools:site,database:kpr,development:kpr};
    const rows=result.skillCategories.map(row=>!remote.skillCategories && ranah && ["data-ai","analysis"].includes(row.id)?{...row,projectIds:[ranah.id]}:row);
    if(ranah && rows.some(r=>r.id==="analysis") && !rows.some(r=>r.id==="data-ai")){
      const ai=defaults.skillCategories.find(r=>r.id==="data-ai");
      if(ai) rows.splice(3,0,{...ai,projectIds:[ranah.id]});
    }
    result.skillCategories=rows.map(row=>{
      const original=defaults.skillCategories.find(r=>r.id===row.id && r.title===row.title);
      if(!original) return row;
      const match=Object.hasOwn(links,row.id) && links[row.id];
      return {...original,projectIds:match?[match.id]:[],...row};
    });
  }
  const featuredSlugs = Array.isArray(remote.featuredProjectSlugs) ? remote.featuredProjectSlugs : defaultFeaturedProjectSlugs;
  result.featuredProjectSlugs = featuredProjects(result.projects, featuredSlugs).map(({ slug }) => slug);
  return result;
}
