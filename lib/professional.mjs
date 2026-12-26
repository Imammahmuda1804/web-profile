import {projectBlocks} from "./projectBlocks.mjs";
import {professionalUrl} from "./portfolioRoutes.mjs";
import {projectProof} from "./roleProof.mjs";

export const sections=["projects","experience","skills","credentials"];
const priorities={
  programmer:["experience","projects","skills"],
  "system-analyst":["projects","skills","experience"],
  "quality-assurance":["projects","skills","experience"],
  "it-support":["skills","projects","experience"],
  "digital-marketing":["credentials","projects","skills"],
};

export function sectionOrder(role){
  const key=role?.focus ?? role?.id;
  const defaults=Object.hasOwn(priorities,key)?priorities[key]:[];
  return [...new Set([...(role?.readingOrder || defaults),...sections])].filter(key=>sections.includes(key));
}
export const sameText=(a,b)=>!!a && !!b && a.trim().replace(/\s+/g," ").toLowerCase()===b.trim().replace(/\s+/g," ").toLowerCase();

export function workLine(project,role,lang){
  const proof=role && projectProof(project,role.focus,lang==="en","professional");
  const lines=[proof,project.summary,project.caseStudy?.result,project.description].filter(Boolean);
  return lines.find(value=>!sameText(value,role?.opening)) || lines[0];
}

export function projectMeta(project,lang){
  const en=lang==="en";
  return [project.workType || project.shortRole,project.year || project.duration,
    project.teamSize && (project.teamSize===1?(en?"Individual":"Individu"):(en?"Team of "+project.teamSize:"Tim "+project.teamSize+" orang"))].filter(Boolean).join(" · ");
}

export function evidenceTarget(project,role,lang){
  if(!role || !project)return null;
  const blocks=projectBlocks(project,{lang,role:role.role,focus:role.focus});
  const explicit=role.targetBlock;
  if(explicit==="overview")return null;
  if(explicit)return blocks.find(b=>b.key===explicit) || null;
  // Prefer a concrete example over the short summary already visible in the list.
  const matched=blocks.filter(b=>b.rank>0);
  return matched.find(b=>b.custom && b.value.kind==="details" && b.value.rows?.length)
    || matched.find(b=>b.key==="design") || matched[0] || null;
}
export function evidenceUrl(project,role,lang,key){
  const href=professionalUrl(lang,role?.role,project);
  if(!key)return href;
  const exists=projectBlocks(project,{lang,role:role?.role,focus:role?.focus}).some(b=>b.key===key);
  return exists?href+"#case-"+key:href;
}

export function references(project,source,id){
  return project.relations?.find(link=>link.source===source && String(link.id)===String(id));
}

export function relatedProjects(work,source,id,role,lang){
  return work.flatMap(({project})=>{
    const relation=references(project,source,id);
    return relation?[{title:project.title,href:evidenceUrl(project,role,lang,relation.block)}]:[];
  });
}

export function nextWork(work,current,role){
  if(!current || work.length<2)return;
  // One route through every project, so two similar cases cannot link only to each other.
  const priority=new Set(role?.examples?.map(card=>card.key));
  const ordered=[work[0],...work.slice(1).filter(card=>priority.has(card.key))];
  const rest=work.slice(1).filter(card=>!priority.has(card.key));
  while(rest.length){
    const categories=ordered.at(-1).project.categories;
    const related=rest.findIndex(card=>card.project.categories.some(k=>categories.includes(k)));
    ordered.push(...rest.splice(Math.max(0,related),1));
  }
  return ordered[(ordered.indexOf(current)+1)%ordered.length];
}
