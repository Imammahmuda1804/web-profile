import { getLocalizedData } from "../data/translations.js";
import { normalizeProjects } from "./projectModel.mjs";
import { makeDecks, studioSettings, itinerary } from "./studioTour.mjs";
import { focusDecks } from "./guidedTour.mjs";
import { roleEvidence } from "./studioEvidence.mjs";
import { projectSlug } from "./portfolioRoutes.mjs";

// Both reading views follow the same publication, ordering and role rules as the room.
export function readingView(data,lang,focus,initialProject){
  const localized=getLocalizedData(data,lang);
  const {profile,featuredProjectSlugs}=localized;
  const projects=normalizeProjects(localized.projects,featuredProjectSlugs,lang);
  const base=makeDecks({...localized,projects},lang);
  const stops=itinerary(studioSettings(data.studio),base,lang);
  const visible=key=>stops.some(s=>s.source===key);
  const role=visible("cv") && base.cv.find(c=>String(c.role)===focus);
  if(role){
    const settings=profile.cvRoles?.find(row=>row.id===role.role);
    role.readingOrder=settings?.readingOrder;
    role.targetBlock=settings?.targetBlock;
  }
  const decks=focusDecks(base,role);
  const links=role?roleEvidence(role,decks).filter(link=>visible(link.source)):[];
  const work=visible("portofolio")?decks.portofolio:[];
  const current=work.find(c=>projectSlug(c.project)===initialProject);
  return {localized,profile,visible,role,decks,links,work,current};
}
